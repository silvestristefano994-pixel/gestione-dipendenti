import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AppDocument, UserRole } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';
import DocumentStatusModal from '../components/modals/DocumentStatusModal';
import { IconFile, IconTrash } from '../constants';

const DocumentsPage: React.FC = () => {
    const { data, currentUser, t, handleUploadDocument, handleConfirmReceipt } = useAppContext();
    const [isUploadModalOpen, setUploadModalOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<AppDocument | null>(null);

    const relevantDocuments = useMemo(() => {
        if (currentUser.role === UserRole.ADMIN) {
            return data.documents.sort((a,b) => b.uploadDate.getTime() - a.uploadDate.getTime());
        }
        return data.documents.filter(doc => doc.assignments[currentUser.id] !== undefined)
            .sort((a,b) => b.uploadDate.getTime() - a.uploadDate.getTime());
    }, [data.documents, currentUser]);
    
    const UploadDocumentModal: React.FC = () => {
        const [description, setDescription] = useState('');
        const [assignedEmployeeIds, setAssignedEmployeeIds] = useState<string[]>([]);
        const [selectedFile, setSelectedFile] = useState<File | null>(null);
        const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
        const fileInputRef = useRef<HTMLInputElement>(null);
        const employees = data.users.filter(u => u.role === UserRole.EMPLOYEE);

        useEffect(() => { return () => { if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl); }; }, [filePreviewUrl]);

        const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
                setSelectedFile(file);
                if (file.type.startsWith('image/')) setFilePreviewUrl(URL.createObjectURL(file));
                else { if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl); setFilePreviewUrl(null); }
            }
        };
    
        const handleRemoveFile = () => {
            setSelectedFile(null);
            if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
            setFilePreviewUrl(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
        };

        const handleUserSelection = (userId: string) => setAssignedEmployeeIds(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
        const toggleSelectAll = () => setAssignedEmployeeIds(assignedEmployeeIds.length === employees.length ? [] : employees.map(e => e.id));

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if (!selectedFile || assignedEmployeeIds.length === 0) { alert("Un file e almeno un destinatario sono obbligatori."); return; }
            const assignments = assignedEmployeeIds.reduce((acc, id) => ({ ...acc, [id]: false }), {});
            handleUploadDocument({ name: selectedFile.name, description, fileUrl: '#', assignments });
            setDescription(''); setAssignedEmployeeIds([]); handleRemoveFile(); setUploadModalOpen(false);
        };

        return (
            <Modal isOpen={isUploadModalOpen} onClose={() => setUploadModalOpen(false)} title={t('documents.upload_document')}>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('documents.file_selection')}</label>
                        {selectedFile ? (
                            <div className="border p-4 rounded-md bg-gray-50 space-y-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 overflow-hidden">
                                        {filePreviewUrl ? <img src={filePreviewUrl} alt="Anteprima del file" className="max-h-40 rounded-md object-contain" />
                                        : <div className="flex items-center gap-3 text-gray-700"><IconFile className="w-10 h-10 text-gray-400 shrink-0" /><div><p className="font-semibold truncate">{selectedFile.name}</p><p className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(2)} KB - {selectedFile.type}</p></div></div>}
                                    </div>
                                    <button type="button" onClick={handleRemoveFile} className="ml-2 text-red-500 hover:text-red-700"><IconTrash className="w-5 h-5" /></button>
                                </div>
                            </div>
                        ) : (
                             <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                <div className="space-y-1 text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    <div className="flex text-sm text-gray-600"><p className="pl-1">{t('documents.upload_cta')}</p></div><p className="text-xs text-gray-500">PNG, JPG, PDF, etc.</p>
                                </div><input ref={fileInputRef} id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileSelect}/>
                            </div>
                        )}
                    </div>
                    <div><label htmlFor="doc-desc" className="block text-sm font-medium text-gray-700">{t('description')}</label><textarea id="doc-desc" value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder={t('documents.description_optional_placeholder')} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">{t('documents.assigned_to')}</label>
                         <div className="flex justify-end"><button type="button" onClick={toggleSelectAll} className="text-xs text-indigo-600 hover:underline">{assignedEmployeeIds.length === employees.length ? t('deselectAll') : t('selectAll')}</button></div>
                         <div className="mt-1 space-y-2 max-h-40 overflow-y-auto border p-2 rounded-md">
                            {employees.map(user => (
                                <div key={user.id} className="flex items-center">
                                    <input id={`assign-user-${user.id}`} type="checkbox" checked={assignedEmployeeIds.includes(user.id)} onChange={() => handleUserSelection(user.id)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded"/>
                                    <label htmlFor={`assign-user-${user.id}`} className="ml-2 block text-sm text-gray-900">{`${user.firstName} ${user.lastName}`}</label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end pt-4"><button type="submit" className="bg-indigo-600 text-white px-4 py-2.5 rounded-md hover:bg-indigo-700 w-full sm:w-auto disabled:bg-indigo-300 disabled:cursor-not-allowed" disabled={!selectedFile || assignedEmployeeIds.length === 0}>{t('confirm')}</button></div>
                </form>
            </Modal>
        );
    };

    return (
        <>
        <Card>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
                <h2 className="text-2xl font-bold text-gray-800">{currentUser.role === UserRole.ADMIN ? t('documents.title_admin') : t('documents.title_employee')}</h2>
                {currentUser.role === UserRole.ADMIN && (<button onClick={() => setUploadModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 w-full sm:w-auto">{t('documents.upload_document')}</button>)}
            </div>
            <div className="overflow-x-auto hidden md:block">
                <table className="w-full text-left">
                     <thead className="bg-gray-50"><tr><th className="p-3">{t('documents.doc_name')}</th><th className="p-3">{t('documents.upload_date')}</th><th className="p-3">{t('status')}</th><th className="p-3">{t('actions')}</th></tr></thead>
                     <tbody>
                        {relevantDocuments.map(doc => {
                            const isConfirmed = currentUser.role === UserRole.EMPLOYEE && doc.assignments[currentUser.id];
                            return (
                                <tr key={doc.id} className="border-b">
                                    <td className="p-3 font-medium">{doc.name}</td><td className="p-3">{doc.uploadDate.toLocaleDateString('it-IT')}</td>
                                    <td className="p-3">{currentUser.role === UserRole.ADMIN ? <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">Gestito</span> : (isConfirmed ? <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">{t('documents.status_confirmed')}</span> : <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">{t('documents.status_pending')}</span>)}</td>
                                    <td className="p-3">{currentUser.role === UserRole.ADMIN ? <button onClick={() => setSelectedDoc(doc)} className="text-indigo-600 hover:underline font-medium">{t('documents.info_button')}</button> : (!isConfirmed && <button onClick={() => handleConfirmReceipt(doc.id)} className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-green-700">{t('documents.confirm_receipt')}</button>)}</td>
                                </tr>);
                        })}
                     </tbody>
                </table>
            </div>
             <div className="md:hidden space-y-3">
                {relevantDocuments.map(doc => {
                    const isConfirmed = currentUser.role === UserRole.EMPLOYEE && doc.assignments[currentUser.id];
                    return (
                        <div key={doc.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                            <p className="font-bold text-gray-800">{doc.name}</p><p className="text-sm text-gray-500">{t('documents.upload_date')}: {doc.uploadDate.toLocaleDateString('it-IT')}</p>
                            <div className="mt-2 pt-2 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <div className="flex-1">{currentUser.role === UserRole.ADMIN ? <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">Gestito</span> : (isConfirmed ? <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">{t('documents.status_confirmed')}</span> : <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">{t('documents.status_pending')}</span>)}</div>
                                {currentUser.role === UserRole.ADMIN ? <button onClick={() => setSelectedDoc(doc)} className="bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-indigo-200 self-end mt-2 sm:mt-0">{t('documents.info_button')}</button> : (!isConfirmed && <button onClick={() => handleConfirmReceipt(doc.id)} className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-green-700 self-end mt-2 sm:mt-0">{t('documents.confirm_receipt')}</button>)}
                            </div>
                        </div> );
                })}
             </div>
            {relevantDocuments.length === 0 && (<p className="text-center text-gray-500 py-8">{currentUser.role === UserRole.ADMIN ? t('documents.no_docs_uploaded') : t('documents.no_docs_assigned')}</p>)}
        </Card>
        {isUploadModalOpen && <UploadDocumentModal />}
        <DocumentStatusModal isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} doc={selectedDoc} users={data.users} />
        </>
    );
};

export default DocumentsPage;
