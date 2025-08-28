import React, { useState } from 'react';
import { ScheduledClosure } from '../../types';
import Modal from '../common/Modal';

interface ScheduledClosureModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddClosure: (closure: Omit<ScheduledClosure, 'id'>) => void;
}

const ScheduledClosureModal: React.FC<ScheduledClosureModalProps> = ({ isOpen, onClose, onAddClosure }) => {
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !startDate || !endDate) { alert('Compilare tutti i campi obbligatori.'); return; }
        if (new Date(startDate) > new Date(endDate)) { alert('La data di fine deve essere uguale o successiva a quella di inizio.'); return; }
        
        onAddClosure({ title, startDate: new Date(startDate), endDate: new Date(endDate), description });
        setTitle(''); setStartDate(''); setEndDate(''); setDescription('');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Aggiungi Chiusura Programmata">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="closure-title" className="block text-sm font-medium text-gray-700">Motivo della Chiusura</label>
                    <input type="text" id="closure-title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="closure-start" className="block text-sm font-medium text-gray-700">Data Inizio</label>
                        <input type="date" id="closure-start" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label htmlFor="closure-end" className="block text-sm font-medium text-gray-700">Data Fine</label>
                        <input type="date" id="closure-end" value={endDate} onChange={e => setEndDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div>
                    <label htmlFor="closure-description" className="block text-sm font-medium text-gray-700">Note (opzionale)</label>
                    <textarea id="closure-description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div className="flex justify-end pt-4 space-x-2">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Annulla</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">Aggiungi Chiusura</button>
                </div>
            </form>
        </Modal>
    );
};

export default ScheduledClosureModal;
