import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import Modal from '../common/Modal';

interface ReportDeliveryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (reason: string, description: string, recipientIds: string[]) => void;
    recipients: User[];
    t: (key: string) => string;
}

const ReportDeliveryModal: React.FC<ReportDeliveryModalProps> = ({ isOpen, onClose, onSubmit, recipients, t }) => {
    const [reason, setReason] = useState('');
    const [otherReason, setOtherReason] = useState('');
    const [description, setDescription] = useState('');
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
    
    const REASONS = [
        'modal.report_reason_defective',
        'modal.report_reason_broken',
        'modal.report_reason_unusable'
    ];
    
    useEffect(() => {
        if(isOpen) {
            setReason(t('modal.report_reason_defective'));
            setOtherReason('');
            setDescription('');
            setSelectedRecipients(recipients.map(a => a.id)); // Default to all
        }
    }, [isOpen, t, recipients]);

    const handleRecipientToggle = (recipientId: string) => {
        setSelectedRecipients(prev => 
            prev.includes(recipientId) ? prev.filter(id => id !== recipientId) : [...prev, recipientId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalReason = reason === 'other' ? otherReason : reason;
        if (!finalReason.trim()) {
            alert('Per favore, specifica un motivo.');
            return;
        }
        if (selectedRecipients.length === 0) {
            alert('Per favore, seleziona almeno un destinatario.');
            return;
        }
        onSubmit(finalReason, description, selectedRecipients);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.report_delivery_title')}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">{t('modal.report_reason')}</label>
                    <div className="mt-2 space-y-2">
                        {REASONS.map(reasonKey => (
                             <div key={reasonKey} className="flex items-center">
                                <input type="radio" id={reasonKey} name="reason" value={t(reasonKey)} checked={reason === t(reasonKey)} onChange={(e) => setReason(e.target.value)} className="h-4 w-4 text-indigo-600 border-gray-300"/>
                                <label htmlFor={reasonKey} className="ml-3 block text-sm text-gray-900">{t(reasonKey)}</label>
                            </div>
                        ))}
                        <div className="flex items-center">
                           <input type="radio" id="reason-other" name="reason" value="other" checked={reason === 'other'} onChange={(e) => setReason(e.target.value)} className="h-4 w-4 text-indigo-600 border-gray-300"/>
                           <label htmlFor="reason-other" className="ml-3 block text-sm text-gray-900">{t('modal.report_reason_other')}</label>
                        </div>
                        {reason === 'other' && (
                            <input type="text" value={otherReason} onChange={(e) => setOtherReason(e.target.value)} required className="mt-1 ml-7 block w-full p-2 border border-gray-300 rounded-md sm:w-auto" />
                        )}
                    </div>
                </div>
                <div>
                    <label htmlFor="report-description" className="block text-sm font-medium text-gray-700">{t('modal.report_description')}</label>
                    <textarea id="report-description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">{t('modal.report_send_to')}</label>
                     <div className="mt-2 space-y-2 p-2 border rounded-md max-h-32 overflow-y-auto">
                        {recipients.map(recipient => (
                             <div key={recipient.id} className="flex items-center">
                                <input type="checkbox" id={`recipient-${recipient.id}`} checked={selectedRecipients.includes(recipient.id)} onChange={() => handleRecipientToggle(recipient.id)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded"/>
                                <label htmlFor={`recipient-${recipient.id}`} className="ml-3 block text-sm text-gray-900">{`${recipient.firstName} ${recipient.lastName}`}</label>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex justify-end pt-4 space-x-2 border-t">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                    <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700">{t('modal.submit_report')}</button>
                </div>
            </form>
        </Modal>
    );
};

export default ReportDeliveryModal;