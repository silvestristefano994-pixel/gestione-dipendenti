import React, { useState, useEffect } from 'react';
import { User, UserPermission } from '../../types';
import Modal from '../common/Modal';
import { IconTrash } from '../../constants';

const GRANTABLE_PERMISSIONS = [
    UserPermission.DELIVER_PPE, UserPermission.DELIVER_EQUIPMENT, UserPermission.UPLOAD_DOCS, 
    UserPermission.MANAGE_PERSONNEL, UserPermission.VIEW_COMPANY_CALENDAR, UserPermission.REQUEST_MEETINGS,
];

interface PersonnelManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    onSave: (updatedUser: User) => void;
    onDelete: (userId: string) => void;
    jobTitles: string[];
    onManageJobTitles: () => void;
    t: (key: string) => string;
}

const PersonnelManagementModal: React.FC<PersonnelManagementModalProps> = ({ isOpen, onClose, user, onSave, onDelete, jobTitles, onManageJobTitles, t }) => {
    const [editedUser, setEditedUser] = useState<User | null>(user);

    useEffect(() => { setEditedUser(user ? { ...user } : null); }, [user]);

    if (!isOpen || !editedUser) return null;

    const handlePermissionChange = (permission: UserPermission, checked: boolean) => {
        setEditedUser(prev => {
            if (!prev) return null;
            const currentPermissions = prev.permissions || [];
            const newPermissions = checked ? [...currentPermissions, permission] : currentPermissions.filter(p => p !== permission);
            return { ...prev, permissions: newPermissions };
        });
    };

    const handleFieldChange = (field: keyof User, value: string) => {
         setEditedUser(prev => prev ? { ...prev, [field]: value } : null);
    };

    const handleSave = () => { if (editedUser) { onSave(editedUser); onClose(); } };

    const handleDelete = () => { if (editedUser && window.confirm(t('personnel.delete_confirm'))) { onDelete(editedUser.id); onClose(); } };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Gestisci ${user?.firstName} ${user?.lastName}`}>
            <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="edit-firstname" className="block text-sm font-medium text-gray-700">{t('firstName')}</label>
                        <input type="text" id="edit-firstname" value={editedUser.firstName} onChange={(e) => handleFieldChange('firstName', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div>
                        <label htmlFor="edit-lastname" className="block text-sm font-medium text-gray-700">{t('lastName')}</label>
                        <input type="text" id="edit-lastname" value={editedUser.lastName} onChange={(e) => handleFieldChange('lastName', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="gender" className="block text-sm font-medium text-gray-700">{t('gender')}</label>
                        <select id="gender" value={editedUser.gender} onChange={(e) => handleFieldChange('gender', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white">
                            <option value="male">{t('male')}</option><option value="female">{t('female')}</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="department" className="block text-sm font-medium text-gray-700">{t('department')}</label>
                        <input type="text" id="department" value={editedUser.department} onChange={(e) => handleFieldChange('department', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                </div>
                 <div>
                    <div className="flex justify-between items-center">
                        <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700">{t('jobTitle')}</label>
                        <button type="button" onClick={onManageJobTitles} className="text-xs text-indigo-600 hover:underline">{t('manage_job_titles')}</button>
                    </div>
                    <select id="jobTitle" value={editedUser.jobTitle} onChange={(e) => handleFieldChange('jobTitle', e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white">
                        {jobTitles.map(title => ( <option key={title} value={title}>{title}</option> )) }
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('actions')}</label>
                     <div className="space-y-2 p-3 border rounded-md max-h-60 overflow-y-auto grid grid-cols-1 sm:grid-cols-2">
                        {GRANTABLE_PERMISSIONS.map(p => (
                            <div key={p} className="flex items-center">
                                <input type="checkbox" id={`perm-${p}`} className="h-4 w-4 text-indigo-600 border-gray-300 rounded" checked={editedUser.permissions.includes(p)} onChange={(e) => handlePermissionChange(p, e.target.checked)} />
                                <label htmlFor={`perm-${p}`} className="ml-3 block text-sm text-gray-900">{p}</label>
                            </div>
                        ))}
                     </div>
                </div>
                 <div className="flex justify-between items-center pt-4 border-t">
                    <button onClick={handleDelete} className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 flex items-center gap-2">
                        <IconTrash /> {t('personnel.delete_employee')}
                    </button>
                    <div className="flex space-x-2">
                        <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                        <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('save')}</button>
                    </div>
                 </div>
            </div>
        </Modal>
    );
};

export default PersonnelManagementModal;
