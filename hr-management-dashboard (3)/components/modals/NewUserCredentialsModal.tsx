import React from 'react';
import { User } from '../../types';
import Modal from '../common/Modal';

interface NewUserCredentialsModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    t: (key: string, placeholders?: Record<string, string | number>) => string;
}

const NewUserCredentialsModal: React.FC<NewUserCredentialsModalProps> = ({ isOpen, onClose, user, t }) => {
    if (!isOpen || !user) return null;

    const appUrl = "https://yourapp.com/join?token=xyz123";
    const fullName = `${user.firstName} ${user.lastName}`;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.employee_added_success')}>
            <div className="space-y-4 text-center">
                <p className="text-lg">{t('modal.credentials_generated', { fullName: fullName })}</p>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-left">
                    <p><strong>{t('email')}:</strong> {user.email}</p>
                    <p><strong>{t('modal.initial_password')}:</strong> password123</p>
                </div>
                <p>{t('modal.share_link')}:</p>
                <div className="flex items-center gap-2">
                    <input type="text" readOnly value={appUrl} className="w-full p-2 border bg-gray-100 rounded-md" />
                    <button onClick={() => navigator.clipboard.writeText(appUrl)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 whitespace-nowrap">{t('modal.copy_link')}</button>
                </div>
                <div className="pt-4">
                    <button onClick={onClose} className="bg-gray-200 text-gray-800 px-6 py-2 rounded-md hover:bg-gray-300">{t('close')}</button>
                </div>
            </div>
        </Modal>
    );
};

export default NewUserCredentialsModal;
