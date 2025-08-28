import React, { useState, useEffect } from 'react';
import { LeaveRequest, LeaveType } from '../../types';
import Modal from '../common/Modal';

interface LeaveRequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddRequest: (request: Omit<LeaveRequest, 'id' | 'status' | 'employeeId'>) => void;
    mode: 'request' | 'sickness' | null;
}

const LeaveRequestModal: React.FC<LeaveRequestModalProps> = ({ isOpen, onClose, onAddRequest, mode }) => {
    const isSicknessMode = mode === 'sickness';

    const [type, setType] = useState<LeaveType>(LeaveType.HOLIDAY);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        if (isOpen) {
            setType(isSicknessMode ? LeaveType.SICKNESS : LeaveType.HOLIDAY);
            setStartDate(''); setEndDate(''); setReason('');
        }
    }, [isOpen, isSicknessMode]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!startDate || !endDate) { alert('Per favore, inserisci le date.'); return; }
        if (new Date(startDate) > new Date(endDate)) { alert('La data di fine non può essere precedente a quella di inizio.'); return; }
        
        onAddRequest({ type, startDate: new Date(startDate), endDate: new Date(endDate), reason });
        onClose();
    };

    if (!isOpen) return null;

    const title = isSicknessMode ? "Segnalazione Malattia" : "Invia Richiesta di Assenza";
    const submitButtonText = isSicknessMode ? "Invia Segnalazione" : "Invia Richiesta";
    const reasonLabel = isSicknessMode ? "Codice Certificato (opzionale)" : "Motivazione (opzionale)";

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="leave-type" className="block text-sm font-medium text-gray-700">Tipo di Richiesta</label>
                    <select id="leave-type" value={type} onChange={e => setType(e.target.value as LeaveType)}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
                        disabled={isSicknessMode}>
                        {isSicknessMode ? ( <option value={LeaveType.SICKNESS}>Malattia</option> ) : (
                           <>
                             <option value={LeaveType.HOLIDAY}>Ferie</option>
                             <option value={LeaveType.PERMIT}>Permesso</option>
                           </>
                        )}
                    </select>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="leave-start" className="block text-sm font-medium text-gray-700">Data Inizio</label>
                        <input type="date" id="leave-start" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label htmlFor="leave-end" className="block text-sm font-medium text-gray-700">Data Fine</label>
                        <input type="date" id="leave-end" value={endDate} onChange={e => setEndDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                 <div>
                    <label htmlFor="leave-reason" className="block text-sm font-medium text-gray-700">{reasonLabel}</label>
                    <textarea id="leave-reason" value={reason} onChange={e => setReason(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Annulla</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{submitButtonText}</button>
                </div>
            </form>
        </Modal>
    );
};

export default LeaveRequestModal;
