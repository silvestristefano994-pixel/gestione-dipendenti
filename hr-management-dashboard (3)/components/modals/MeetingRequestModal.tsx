import React, { useState } from 'react';
import { Meeting, User, UserRole } from '../../types';
import Modal from '../common/Modal';

interface MeetingRequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    users: User[];
    onAddMeeting: (meeting: Pick<Meeting, 'title' | 'participantIds' | 'startDate' | 'endDate'>) => void;
    currentUser: User;
}

const MeetingRequestModal: React.FC<MeetingRequestModalProps> = ({ isOpen, onClose, users, onAddMeeting, currentUser }) => {
    const [title, setTitle] = useState('');
    const [participantIds, setParticipantIds] = useState<string[]>([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleParticipantChange = (userId: string) => {
        setParticipantIds(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const participantsToValidate = currentUser.role === UserRole.ADMIN ? participantIds : [];
        if (!title || (currentUser.role === UserRole.ADMIN && participantsToValidate.length === 0) || !startDate || !endDate) {
            alert('Per favore, compila tutti i campi obbligatori.'); return;
        }
        if (new Date(startDate) >= new Date(endDate)) {
            alert('La data di fine deve essere successiva alla data di inizio.'); return;
        }

        onAddMeeting({ title, participantIds, startDate: new Date(startDate), endDate: new Date(endDate) });
        setTitle(''); setParticipantIds([]); setStartDate(''); setEndDate('');
        onClose();
    };
    
    const availableUsers = users.filter(u => u.role === UserRole.EMPLOYEE && u.id !== currentUser.id);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Richiedi Riunione">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="meet-title" className="block text-sm font-medium text-gray-700">Titolo Riunione</label>
                    <input type="text" id="meet-title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                         <label htmlFor="meet-start" className="block text-sm font-medium text-gray-700">Inizio</label>
                         <input type="datetime-local" id="meet-start" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                     <div>
                         <label htmlFor="meet-end" className="block text-sm font-medium text-gray-700">Fine</label>
                         <input type="datetime-local" id="meet-end" value={endDate} onChange={e => setEndDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                 <div>
                     <label className="block text-sm font-medium text-gray-700">Altri Partecipanti</label>
                     <div className="mt-1 space-y-2 max-h-40 overflow-y-auto border p-2 rounded-md">
                        {availableUsers.map(user => (
                            <div key={user.id} className="flex items-center">
                                <input id={`user-${user.id}`} type="checkbox" checked={participantIds.includes(user.id)} onChange={() => handleParticipantChange(user.id)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded"/>
                                <label htmlFor={`user-${user.id}`} className="ml-2 block text-sm text-gray-900">{`${user.firstName} ${user.lastName}`}</label>
                            </div>
                        ))}
                     </div>
                     <p className="text-xs text-gray-500 mt-1">{currentUser.role === UserRole.ADMIN ? 'Seleziona almeno un partecipante.' : 'L\'amministratore e tu sarete aggiunti automaticamente.'}</p>
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Annulla</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">Conferma Riunione</button>
                </div>
            </form>
        </Modal>
    );
};

export default MeetingRequestModal;
