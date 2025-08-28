
import React, { useRef, useState } from 'react';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';

const PersonalInfoPage: React.FC = () => {
    const { currentUser, t, handleUpdateProfilePicture, handleChangePassword } = useAppContext();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) { handleUpdateProfilePicture(event.target.result as string); }
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleChangePassword(currentPassword, newPassword);
        setCurrentPassword(''); setNewPassword(''); setConfirmNewPassword('');
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">{t('personalInfo.title')}</h2>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 flex flex-col items-center">
                        <img src={currentUser.profilePictureUrl} alt={`${currentUser.firstName} ${currentUser.lastName}`} className="w-32 h-32 rounded-full mb-4 object-cover" />
                        <input type="file" ref={fileInputRef} onChange={handlePhotoChange} accept="image/*" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 text-sm font-medium">{t('personalInfo.change_photo')}</button>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div><h3 className="text-sm font-medium text-gray-500">{t('fullName')}</h3><p className="text-lg text-gray-800">{`${currentUser.firstName} ${currentUser.lastName}`}</p></div>
                        <div><h3 className="text-sm font-medium text-gray-500">{t('email')}</h3><p className="text-lg text-gray-800">{currentUser.email}</p></div>
                        <div><h3 className="text-sm font-medium text-gray-500">{t('jobTitle')}</h3><p className="text-lg text-gray-800">{currentUser.jobTitle}</p></div>
                        <div><h3 className="text-sm font-medium text-gray-500">{t('department')}</h3><p className="text-lg text-gray-800">{currentUser.department}</p></div>
                        <div className="pt-4 border-t">
                            <h3 className="text-sm font-medium text-gray-500">{t('personalInfo.authorizations')}</h3>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {currentUser.permissions.length > 0 ? currentUser.permissions.map(p => (
                                    <span key={p} className="px-2 py-1 text-xs font-semibold text-indigo-800 bg-indigo-100 rounded-full">{p}</span>
                                )) : <p className="text-sm text-gray-500">{t('personalInfo.no_authorizations')}</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
            <Card>
                <h3 className="text-xl font-semibold mb-4 border-b pb-2">{t('personalInfo.password_management')}</h3>
                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                    <div><label htmlFor="current-pass" className="block text-sm font-medium text-gray-700">{t('personalInfo.current_password')}</label><input type="password" id="current-pass" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label htmlFor="new-pass" className="block text-sm font-medium text-gray-700">{t('personalInfo.new_password')}</label><input type="password" id="new-pass" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label htmlFor="confirm-new-pass" className="block text-sm font-medium text-gray-700">{t('personalInfo.confirm_new_password')}</label><input type="password" id="confirm-new-pass" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div className="flex justify-end"><button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('personalInfo.change_password_button')}</button></div>
                </form>
            </Card>
        </div>
    );
};

export default PersonalInfoPage;