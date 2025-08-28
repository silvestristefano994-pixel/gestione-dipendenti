import React, { useState, useEffect } from 'react';
import { ManagedPpe, PpeLimitPeriod } from '../../types';
import Modal from '../common/Modal';
import { IconTrash } from '../../constants';

interface ManagePpeModalProps {
    isOpen: boolean;
    onClose: () => void;
    managedPpe: ManagedPpe[];
    onSave: (newPpeList: ManagedPpe[]) => void;
    t: (key: string, placeholders?: Record<string, string | number>) => string;
}

const ManagePpeModal: React.FC<ManagePpeModalProps> = ({ isOpen, onClose, managedPpe, onSave, t }) => {
    const [ppes, setPpes] = useState<ManagedPpe[]>(managedPpe);
    const [newPpeName, setNewPpeName] = useState('');
    const [newPpeSupplier, setNewPpeSupplier] = useState('');
    const [newPpeLimit, setNewPpeLimit] = useState(1);
    const [newPpePeriod, setNewPpePeriod] = useState<PpeLimitPeriod>(PpeLimitPeriod.MONTHLY);

    useEffect(() => { if (isOpen) { setPpes(managedPpe); } }, [isOpen, managedPpe]);

    const handleAddPpe = () => {
        if (newPpeName.trim() && !ppes.some(p => p.name.toLowerCase() === newPpeName.trim().toLowerCase())) {
            const newPpe: ManagedPpe = {
                id: `mppe_${Date.now()}`, name: newPpeName.trim(), supplier: newPpeSupplier.trim(),
                limit: newPpeLimit, period: newPpePeriod,
            };
            setPpes([...ppes, newPpe]);
            setNewPpeName(''); setNewPpeSupplier(''); setNewPpeLimit(1); setNewPpePeriod(PpeLimitPeriod.MONTHLY);
        }
    };

    const handleRemovePpe = (idToRemove: string) => { setPpes(ppes.filter(p => p.id !== idToRemove)); };
    
    const handleSave = () => { onSave(ppes); onClose(); };

    const getPeriodAbbreviation = (period: PpeLimitPeriod) => {
        switch(period) {
            case PpeLimitPeriod.WEEKLY: return t('periodAbbr.weekly');
            case PpeLimitPeriod.MONTHLY: return t('periodAbbr.monthly');
            case PpeLimitPeriod.ANNUAL: return t('periodAbbr.annual');
            default: return '';
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.manage_ppe_title')}>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('modal.add_new_ppe')}</label>
                    <div className="p-3 border rounded-md grid grid-cols-1 sm:grid-cols-2 gap-2 bg-gray-50">
                        <input type="text" value={newPpeName} onChange={e => setNewPpeName(e.target.value)} placeholder={t('modal.ppe_name_placeholder')} className="p-2 border border-gray-300 rounded-md sm:col-span-2"/>
                        <input type="text" value={newPpeSupplier} onChange={e => setNewPpeSupplier(e.target.value)} placeholder={t('supplier')} className="p-2 border border-gray-300 rounded-md sm:col-span-2"/>
                        <input type="number" value={newPpeLimit} onChange={e => setNewPpeLimit(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" placeholder={t('modal.limit_placeholder')} className="w-full p-2 border border-gray-300 rounded-md"/>
                        <select value={newPpePeriod} onChange={e => setNewPpePeriod(e.target.value as PpeLimitPeriod)} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                           <option value={PpeLimitPeriod.WEEKLY}>{t('weekly')}</option>
                           <option value={PpeLimitPeriod.MONTHLY}>{t('monthly')}</option>
                           <option value={PpeLimitPeriod.ANNUAL}>{t('annual')}</option>
                        </select>
                        <button onClick={handleAddPpe} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 sm:col-span-2">Aggiungi</button>
                    </div>
                </div>
                <div className="border rounded-md p-2 max-h-60 overflow-y-auto space-y-2">
                    {ppes.length > 0 ? ppes.map(ppe => (
                        <div key={ppe.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                            <div>
                                <span className="font-semibold">{ppe.name}</span>
                                {ppe.supplier && <span className="text-xs text-gray-500 ml-2 block sm:inline">Fornitore: {ppe.supplier}</span>}
                                <span className="text-xs text-gray-500 ml-2 block sm:inline">({t('modal.limit_display', { limit: ppe.limit, period: getPeriodAbbreviation(ppe.period) })})</span>
                            </div>
                            <button onClick={() => handleRemovePpe(ppe.id)} className="text-red-500 hover:text-red-700">
                                 <IconTrash className="w-5 h-5" />
                            </button>
                        </div>
                    )) : <p className="text-center text-gray-400 p-4">{t('modal.no_ppe_defined')}</p>}
                </div>
            </div>
            <div className="flex justify-end pt-4 mt-4 border-t space-x-2">
                <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('save')}</button>
            </div>
        </Modal>
    );
};

export default ManagePpeModal;
