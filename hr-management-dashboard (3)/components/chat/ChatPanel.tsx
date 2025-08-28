import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useAppContext } from '../../context/DataContext';
import { ChatConversation, ChatMessage } from '../../types';
import { IconPaperclip, IconPaperPlane, IconXCircle, IconFile, IconUsersGroup, IconPlus, IconChatBubble } from '../../constants';

const ChatPanel: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { currentUser, data, t, handleSendMessage, handleCreateConversation, handleCreateGroup } = useAppContext();
    const { users, conversations, messages } = data;
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
    const [view, setView] = useState<'conversations' | 'new_dm' | 'new_group'>('conversations');
    const [newMessage, setNewMessage] = useState('');
    const [groupName, setGroupName] = useState('');
    const [selectedGroupParticipants, setSelectedGroupParticipants] = useState<string[]>([]);
    const [showMobileDetailView, setShowMobileDetailView] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
        }
    }, [messages, activeConversationId]);
    
    useEffect(() => {
        if (!isOpen) {
            setShowMobileDetailView(false);
            setView('conversations');
            setActiveConversationId(null);
        }
    }, [isOpen]);

    const activeConversation = useMemo(() => conversations.find(c => c.id === activeConversationId), [activeConversationId, conversations]);

    const getConversationDetails = useCallback((conv: ChatConversation) => {
        const lastMessage = messages.filter(m => m.conversationId === conv.id).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
        
        let lastMessageText = '';
        if (lastMessage?.text) {
            lastMessageText = lastMessage.text;
        } else if (lastMessage?.file) {
            lastMessageText = `File: ${lastMessage.file.name}`;
        }
        
        const today = new Date();
        const msgDate = lastMessage ? new Date(lastMessage.timestamp) : null;
        let lastMessageTimestamp = '';
        if (msgDate) {
            if (msgDate.toDateString() === today.toDateString()) {
                lastMessageTimestamp = msgDate.toLocaleTimeString(navigator.language, { hour: '2-digit', minute: '2-digit' });
            } else {
                lastMessageTimestamp = msgDate.toLocaleDateString(navigator.language, { day: '2-digit', month: '2-digit' });
            }
        }

        if (conv.isGroup) {
            return {
                name: conv.name || 'Group Chat',
                avatar: null,
                lastMessage: lastMessageText,
                timestamp: lastMessageTimestamp,
            };
        }
        
        const otherUserId = conv.participantIds.find(id => id !== currentUser.id);
        const otherUser = users.find(u => u.id === otherUserId);

        return {
            name: otherUser ? `${otherUser.firstName} ${otherUser.lastName}` : 'User',
            avatar: otherUser?.profilePictureUrl,
            lastMessage: lastMessageText,
            timestamp: lastMessageTimestamp,
        };
    }, [messages, users, currentUser.id]);


    const handleSelectConversation = (convId: string) => {
        setActiveConversationId(convId);
        setView('conversations');
        setShowMobileDetailView(true);
    };

    const handleShowNewDm = () => { setView('new_dm'); setShowMobileDetailView(true); };
    const handleShowNewGroup = () => { setView('new_group'); setShowMobileDetailView(true); };
    const handleBackToList = () => { setShowMobileDetailView(false); setView('conversations'); setActiveConversationId(null); setGroupName(''); setSelectedGroupParticipants([]); };

    const handleSendMessageSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() && activeConversationId) {
            handleSendMessage(activeConversationId, newMessage);
            setNewMessage('');
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && activeConversationId) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    handleSendMessage(activeConversationId, undefined, { name: file.name, type: file.type, url: event.target.result as string });
                }
            };
            reader.readAsDataURL(file);
        }
         if (fileInputRef.current) fileInputRef.current.value = "";
    };
    
    const handleCreateDm = (userId: string) => {
        const newConv = handleCreateConversation([userId]);
        setActiveConversationId(newConv.id);
        setView('conversations');
    };

    const handleCreateGroupSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (groupName.trim() && selectedGroupParticipants.length > 0) {
            const newGroup = handleCreateGroup(selectedGroupParticipants, groupName);
            setActiveConversationId(newGroup.id);
            setView('conversations');
            setGroupName(''); setSelectedGroupParticipants([]);
        }
    };
    
    const handleParticipantToggle = (userId: string) => setSelectedGroupParticipants(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);

    const usersForNewDm = useMemo(() => {
        const existingDmPartners = conversations.filter(c => !c.isGroup && c.participantIds.includes(currentUser.id)).flatMap(c => c.participantIds).filter(id => id !== currentUser.id);
        return users.filter(u => u.id !== currentUser.id && !existingDmPartners.includes(u.id));
    }, [users, conversations, currentUser.id]);

    const usersForNewGroup = users.filter(u => u.id !== currentUser.id);

    const renderMessageContent = (message: ChatMessage) => {
        if (message.text) return <p className="break-words">{message.text}</p>;
        if (message.file) {
            if (message.file.type.startsWith('image/')) {
                return <img src={message.file.url} alt={message.file.name} className="max-w-xs max-h-48 rounded-md object-cover" />;
            }
            return (
                <a href={message.file.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-gray-200 p-2 rounded-md hover:bg-gray-300">
                    <IconFile className="w-6 h-6 text-gray-600 shrink-0" /><span className="text-sm font-medium text-gray-800 break-all">{message.file.name}</span>
                </a>
            );
        }
        return null;
    };
    
    if (!isOpen) return null;

    const BackButton = () => (
        <button onClick={handleBackToList} className="md:hidden mr-2 p-1 text-gray-600 hover:text-gray-900 rounded-full hover:bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-30 z-50 flex items-end justify-end">
            <div className={`bg-white rounded-t-lg shadow-2xl w-full max-w-4xl h-[70vh] flex flex-col transition-transform duration-300 ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}>
                <div className="flex h-full overflow-hidden">
                    <div className={`w-full md:w-1/3 border-r flex flex-col ${showMobileDetailView ? 'hidden md:flex' : 'flex'}`}>
                        <div className="p-4 border-b flex justify-between items-center shrink-0"><h2 className="text-xl font-bold">{t('chat.title')}</h2><button onClick={onClose} className="text-gray-500 hover:text-gray-800"><IconXCircle className="w-6 h-6" /></button></div>
                        <div className="p-2 border-b flex gap-2 shrink-0"><button onClick={handleShowNewDm} className={`flex-1 text-sm font-semibold p-2 rounded-md flex items-center justify-center gap-2 hover:bg-gray-100`}><IconPlus className="w-4 h-4" />{t('chat.new_chat_button')}</button><button onClick={handleShowNewGroup} className={`flex-1 text-sm font-semibold p-2 rounded-md flex items-center justify-center gap-2 hover:bg-gray-100`}><IconUsersGroup className="w-4 h-4" />{t('chat.create_group_button')}</button></div>
                        <div className="flex-1 overflow-y-auto">
                            {conversations.map(conv => {
                                const details = getConversationDetails(conv);
                                return (
                                <div key={conv.id} onClick={() => handleSelectConversation(conv.id)} className={`p-3 flex items-start gap-3 cursor-pointer border-l-4 ${activeConversationId === conv.id ? 'bg-indigo-50 border-indigo-500' : 'border-transparent hover:bg-gray-50'}`}>
                                    {details.avatar ? <img src={details.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" /> : <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0"><IconUsersGroup className="w-6 h-6 text-gray-500"/></div> }
                                    <div className="flex-1 truncate">
                                        <div className="flex justify-between items-baseline"><p className="font-semibold truncate">{details.name}</p><p className="text-xs text-gray-400 shrink-0">{details.timestamp}</p></div>
                                        <p className="text-sm text-gray-500 truncate">{details.lastMessage}</p>
                                    </div>
                                </div>
                            )})}
                        </div>
                    </div>
                    <div className={`w-full md:w-2/3 flex flex-col bg-gray-50 ${!showMobileDetailView ? 'hidden md:flex' : 'flex'}`}>
                        {view === 'conversations' && activeConversation ? (() => {
                            const details = getConversationDetails(activeConversation);
                            return (
                             <>
                                <div className="p-3 border-b flex items-center gap-3 bg-white shrink-0 shadow-sm"><BackButton />
                                    {details.avatar ? <img src={details.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" /> : <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0"><IconUsersGroup className="w-6 h-6 text-gray-500"/></div>}
                                    <h3 className="text-lg font-bold truncate">{details.name}</h3>
                                </div>
                                <div ref={messagesEndRef} className="flex-1 p-4 overflow-y-auto space-y-4">
                                    {messages.filter(m => m.conversationId === activeConversationId).sort((a,b)=>a.timestamp.getTime() - b.timestamp.getTime()).map(message => (
                                        <div key={message.id} className={`flex items-end gap-2 ${message.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`px-3 py-2 rounded-xl max-w-md ${message.senderId === currentUser.id ? 'bg-indigo-600 text-white' : 'bg-white shadow-sm'}`}>
                                                {renderMessageContent(message)}
                                                <p className={`text-xs mt-1 text-right ${message.senderId === currentUser.id ? 'text-indigo-200' : 'text-gray-400'}`}>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-3 bg-white border-t shrink-0">
                                    <form onSubmit={handleSendMessageSubmit} className="flex items-center gap-2">
                                        <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 hover:text-indigo-600 rounded-full hover:bg-gray-100"><IconPaperclip className="w-6 h-6" /></button>
                                        <input ref={fileInputRef} type="file" onChange={handleFileChange} className="hidden" />
                                        <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder={t('chat.write_message')} className="flex-1 px-4 py-2 border border-gray-300 rounded-full bg-gray-100 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500" />
                                        <button type="submit" className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:bg-indigo-300" disabled={!newMessage.trim()}><IconPaperPlane className="w-5 h-5" /></button>
                                    </form>
                                </div>
                             </>
                        )})() : view === 'new_dm' ? (
                            <div className="flex flex-col h-full"><div className="p-4 border-b text-lg font-bold bg-white flex items-center shrink-0"><BackButton />{t('chat.select_user_to_chat')}</div>
                                <div className="flex-1 overflow-y-auto p-2">
                                {usersForNewDm.length > 0 ? usersForNewDm.map(user => (<div key={user.id} onClick={() => handleCreateDm(user.id)} className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 cursor-pointer"><img src={user.profilePictureUrl} alt="" className="w-10 h-10 rounded-full" /><span>{`${user.firstName} ${user.lastName}`}</span></div>)) : <p className="p-4 text-center text-gray-500">{t('chat.all_employees_have_chat')}</p>}
                                </div>
                            </div>
                        ) : view === 'new_group' ? (
                            <div className="flex flex-col h-full"><div className="p-4 border-b text-lg font-bold bg-white flex items-center shrink-0"><BackButton />{t('modal.new_group')}</div>
                                <form onSubmit={handleCreateGroupSubmit} className="flex-1 flex flex-col overflow-hidden">
                                    <div className="p-4 space-y-4 shrink-0"><input type="text" value={groupName} onChange={e => setGroupName(e.target.value)} placeholder={t('modal.group_name_placeholder')} required className="w-full p-2 border rounded-md" /><label className="font-semibold">{t('modal.select_participants')}</label></div>
                                    <div className="flex-1 overflow-y-auto px-4 space-y-2">
                                        {usersForNewGroup.map(user => (<div key={user.id} className="flex items-center p-2 rounded-md hover:bg-gray-100"><input id={`part-${user.id}`} type="checkbox" checked={selectedGroupParticipants.includes(user.id)} onChange={() => handleParticipantToggle(user.id)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded" /><label htmlFor={`part-${user.id}`} className="ml-3 flex items-center gap-3 cursor-pointer"><img src={user.profilePictureUrl} alt="" className="w-8 h-8 rounded-full" />{`${user.firstName} ${user.lastName}`}</label></div>))}
                                    </div>
                                    <div className="p-4 border-t mt-auto shrink-0"><button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-md font-bold hover:bg-indigo-700 disabled:bg-indigo-300" disabled={!groupName.trim() || selectedGroupParticipants.length === 0}>{t('modal.create_group')}</button></div>
                                </form>
                            </div>
                        ) : (
                            <div className="hidden md:flex items-center justify-center h-full text-center text-gray-500">
                                <div><IconChatBubble className="w-24 h-24 mx-auto text-gray-300" /><p className="mt-4 text-lg">{t('chat.select_conversation')}</p></div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPanel;
