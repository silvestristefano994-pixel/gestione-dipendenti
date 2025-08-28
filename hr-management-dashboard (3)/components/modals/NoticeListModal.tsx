import React, { useEffect } from 'react';
import { Notice } from '../../types';
import Modal from '../common/Modal';
import { IconBell } from '../../constants';

interface NoticeListModalProps {
    isOpen: boolean;
    onClose: () => void;
    notices: Notice[];
    onMarkAsRead: (noticeIds: string[]) => void;
    t: (key: string, placeholders?: Record<string, string | number>) => string;
}

const NoticeListModal: React.FC<NoticeListModalProps> = ({ isOpen, onClose, notices, onMarkAsRead, t }) => {
    
    useEffect(() => {
        if (isOpen) {
            const unreadIds = notices.filter(n => !n.isRead).map(n => n.id);
            if (unreadIds.length > 0) {
                setTimeout(() => onMarkAsRead(unreadIds), 500);
            }
        }
    }, [isOpen, notices, onMarkAsRead]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.notices_title')}>
            {notices.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                    {notices.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).map(notice => (
                        <li key={notice.id} className="py-3 flex items-start gap-3">
                            <div className={`mt-1 p-2 rounded-full ${notice.isRead ? 'bg-gray-100' : 'bg-indigo-100'}`}>
                                <IconBell className={`w-5 h-5 ${notice.isRead ? 'text-gray-500' : 'text-indigo-600'}`} />
                            </div>
                            <div>
                                <p className={`text-sm ${notice.isRead ? 'text-gray-600' : 'text-gray-800 font-medium'}`}>
                                    {t(notice.messageKey, notice.messagePayload)}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    {new Date(notice.timestamp).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-500 text-center py-8">{t('dashboard.no_new_notices')}</p>
            )}
        </Modal>
    );
};

export default NoticeListModal;
