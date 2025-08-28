import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { IconTrash } from '../../constants';

interface ManageJobTitlesModalProps {
    isOpen: boolean;
    onClose: () => void;
    jobTitles: string[];
    onSave: (newJobTitles: string[]) => void;
    t: (key: string) => string;
}

const ManageJobTitlesModal: React.FC<ManageJobTitlesModalProps> = ({ isOpen, onClose, jobTitles, onSave, t }) => {
    const [titles, setTitles] = useState(jobTitles);
    const [newTitle, setNewTitle] = useState('');

    useEffect(() => {
        if (isOpen) { setTitles(jobTitles); }
    }, [isOpen, jobTitles]);

    const handleAddTitle = () => {
        if (newTitle.trim() && !titles.map(t => t.toLowerCase()).includes(newTitle.trim().toLowerCase())) {
            setTitles([...titles, newTitle.trim()]);
            setNewTitle('');
        }
    };

    const handleRemoveTitle = (titleToRemove: string) => {
        setTitles(titles.filter(title => title !== titleToRemove));
    };
    
    const handleSave = () => { onSave(titles); onClose(); };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.manage_job_titles_title')}>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">{t('modal.add_new_job_title')}</label>
                    <div className="mt-1 flex gap-2">
                        <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder={t('modal.job_title_placeholder')}
                            className="flex-1 p-2 border border-gray-300 rounded-md"/>
                        <button onClick={handleAddTitle} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">Aggiungi</button>
                    </div>
                </div>
                <div className="border rounded-md p-2 max-h-60 overflow-y-auto space-y-2">
                    {titles.length > 0 ? titles.map(title => (
                        <div key={title} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                            <span>{title}</span>
                            <button onClick={() => handleRemoveTitle(title)} className="text-red-500 hover:text-red-700">
                                 <IconTrash className="w-5 h-5" />
                            </button>
                        </div>
                    )) : <p className="text-center text-gray-400 p-4">Nessuna mansione definita.</p>}
                </div>
            </div>
            <div className="flex justify-end pt-4 mt-4 border-t space-x-2">
                <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('save')}</button>
            </div>
        </Modal>
    );
};

export default ManageJobTitlesModal;
