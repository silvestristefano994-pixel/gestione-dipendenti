import React, { useState, useEffect } from 'react';
import { User, UserRole, UserPermission } from '../../types';
import Modal from '../common/Modal';

const GRANTABLE_PERMISSIONS = [
    UserPermission.DELIVER_PPE, 
    UserPermission.DELIVER_EQUIPMENT, 
    UserPermission.UPLOAD_DOCS, 
    UserPermission.MANAGE_PERSONNEL,
    UserPermission.VIEW_COMPANY_CALENDAR,
    UserPermission.REQUEST_MEETINGS,
];

interface AddEmployeeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddEmployee: (newUser: Omit<User, 'id' | 'profilePictureUrl' | 'sizes' | 'password' | 'language'>) => void;
    jobTitles: string[];
    onManageJobTitles: () => void;
    t: (key: string) => string;
}

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ isOpen, onClose, onAddEmployee, jobTitles, onManageJobTitles, t }) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [jobTitle, setJobTitle] = useState(jobTitles[0] || '');
    const [department, setDepartment] = useState('');
    const [permissions, setPermissions] = useState<UserPermission[]>([]);
    const [gender, setGender] = useState<'male' | 'female'>('male');

    useEffect(() => {
        if(isOpen && jobTitles.length > 0 && !jobTitles.includes(jobTitle)){
            setJobTitle(jobTitles[0]);
        }
    }, [isOpen, jobTitles, jobTitle]);
    
    const handlePermissionChange = (permission: UserPermission, checked: boolean) => {
        setPermissions(prev => checked ? [...prev, permission] : prev.filter(p => p !== permission));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!firstName.trim() || !lastName.trim() || !email.trim()) {
            alert("Nome, Cognome e Email sono obbligatori.");
            return;
        }
        onAddEmployee({
            firstName, lastName, email, jobTitle, department, permissions, gender, role: UserRole.EMPLOYEE,
        });
        // Reset form
        setFirstName(''); setLastName(''); setEmail(''); setJobTitle(jobTitles[0] || '');
        setDepartment(''); setPermissions([]); setGender('male');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.add_employee_title')}>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="emp-firstname" className="block text-sm font-medium text-gray-700">{t('firstName')}</label>
                        <input type="text" id="emp-firstname" value={firstName} onChange={e => setFirstName(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label htmlFor="emp-lastname" className="block text-sm font-medium text-gray-700">{t('lastName')}</label>
                        <input type="text" id="emp-lastname" value={lastName} onChange={e => setLastName(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="emp-email" className="block text-sm font-medium text-gray-700">{t('email')}</label>
                        <input type="email" id="emp-email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label htmlFor="emp-gender" className="block text-sm font-medium text-gray-700">{t('gender')}</label>
                        <select id="emp-gender" value={gender} onChange={e => setGender(e.target.value as 'male' | 'female')} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white">
                            <option value="male">{t('male')}</option>
                            <option value="female">{t('female')}</option>
                        </select>
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="emp-dept" className="block text-sm font-medium text-gray-700">{t('department')}</label>
                        <input type="text" id="emp-dept" value={department} onChange={e => setDepartment(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <div className="flex justify-between items-center">
                            <label htmlFor="emp-job" className="block text-sm font-medium text-gray-700">{t('jobTitle')}</label>
                             <div className="flex gap-4">
                                <button type="button" onClick={onManageJobTitles} className="text-xs text-indigo-600 hover:underline">{t('manage_job_titles')}</button>
                             </div>
                        </div>
                        <select id="emp-job" value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white">
                           {jobTitles.map(title => <option key={title} value={title}>{title}</option>)}
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Autorizzazioni</label>
                     <div className="space-y-2 p-3 border rounded-md max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2">
                        {GRANTABLE_PERMISSIONS.map(p => (
                            <div key={p} className="flex items-center">
                                <input type="checkbox" id={`new-perm-${p}`} checked={permissions.includes(p)} onChange={(e) => handlePermissionChange(p, e.target.checked)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded" />
                                <label htmlFor={`new-perm-${p}`} className="ml-3 block text-sm text-gray-900">{p}</label>
                            </div>
                        ))}
                     </div>
                </div>
                 <div className="flex justify-end pt-4 border-t space-x-2">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">Crea Dipendente</button>
                 </div>
            </form>
        </Modal>
    );
};

export default AddEmployeeModal;
