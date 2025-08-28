
import React from 'react';
import { User, UserRole } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';

interface PersonnelPageProps {
    onEditUser: (user: User) => void;
    onAddEmployee: () => void;
    onOpenHistory: (user: User) => void;
}

const PersonnelPage: React.FC<PersonnelPageProps> = ({ onEditUser, onAddEmployee, onOpenHistory }) => {
    const { data, t } = useAppContext();
    const users = data.users;

    return (
        <Card>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
                <h2 className="text-2xl font-bold text-gray-800">{t('personnel.title')}</h2>
                <button onClick={onAddEmployee} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 w-full sm:w-auto">{t('personnel.add_employee')}</button>
            </div>
            <div className="overflow-x-auto hidden md:block">
                <table className="w-full text-left">
                    <thead className="bg-gray-50"><tr><th className="p-3">{t('fullName')}</th><th className="p-3">{t('jobTitle')}</th><th className="p-3">{t('department')}</th><th className="p-3">{t('email')}</th><th className="p-3">{t('actions')}</th></tr></thead>
                    <tbody>
                        {users.filter(u => u.role === UserRole.EMPLOYEE).map(user => (
                            <tr key={user.id} className="border-b">
                                <td className="p-3 flex items-center gap-3"><img src={user.profilePictureUrl} alt={`${user.firstName} ${user.lastName}`} className="w-8 h-8 rounded-full"/>{`${user.firstName} ${user.lastName}`}</td>
                                <td className="p-3">{user.jobTitle}</td><td className="p-3">{user.department}</td><td className="p-3">{user.email}</td>
                                <td className="p-3 space-x-2">
                                    <button onClick={() => onEditUser(user)} className="text-indigo-600 hover:underline font-medium">{t('personnel.manage_button')}</button>
                                    <button onClick={() => onOpenHistory(user)} className="text-gray-600 hover:underline font-medium">{t('personnel.info_button')}</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="md:hidden space-y-4">
                 {users.filter(u => u.role === UserRole.EMPLOYEE).map(user => (
                    <div key={user.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-3 mb-3"><img src={user.profilePictureUrl} alt={`${user.firstName} ${user.lastName}`} className="w-10 h-10 rounded-full"/><div><p className="font-bold text-gray-800">{`${user.firstName} ${user.lastName}`}</p><p className="text-sm text-gray-500">{user.jobTitle}</p></div></div>
                        <div className="text-sm space-y-1 mb-3 border-t pt-3"><p><strong>{t('department')}:</strong> {user.department}</p><p><strong>{t('email')}:</strong> {user.email}</p></div>
                        <div className="grid grid-cols-2 gap-2 pt-3 border-t">
                            <button onClick={() => onEditUser(user)} className="bg-indigo-100 text-indigo-700 text-sm font-semibold py-2 px-3 rounded-md">{t('personnel.manage_button')}</button>
                            <button onClick={() => onOpenHistory(user)} className="bg-gray-200 text-gray-700 text-sm font-semibold py-2 px-3 rounded-md">{t('personnel.info_button')}</button>
                        </div>
                    </div>
                 ))}
            </div>
        </Card>
    );
};

export default PersonnelPage;