import React from 'react';
import { AppDocument, User } from '../../types';
import Modal from '../common/Modal';
import { IconCheck } from '../../constants';

interface DocumentStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
    doc: AppDocument | null;
    users: User[];
}

const DocumentStatusModal: React.FC<DocumentStatusModalProps> = ({ isOpen, onClose, doc, users }) => {
    if (!isOpen || !doc) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Stato Documento: ${doc.name}`}>
            <ul className="divide-y divide-gray-200">
                {Object.entries(doc.assignments).map(([employeeId, hasConfirmed]) => {
                    const user = users.find(u => u.id === employeeId);
                    return (
                        <li key={employeeId} className="py-2 flex justify-between items-center">
                            <span>{user ? `${user.firstName} ${user.lastName}` : 'Sconosciuto'}</span>
                            {hasConfirmed ? (
                                <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full flex items-center gap-1.5"><IconCheck className="w-4 h-4" />Confermato</span>
                            ) : (
                                <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">In attesa</span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </Modal>
    );
};

export default DocumentStatusModal;
