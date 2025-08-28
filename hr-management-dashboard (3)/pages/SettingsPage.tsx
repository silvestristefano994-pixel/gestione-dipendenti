import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';

const SettingsPage: React.FC = () => {
    // FIX: Rename `handleSaveProfile` from context to avoid conflict with the local handler.
    const { data, currentUser, t, handleSaveConfig, handleSaveProfile: onSaveProfile } = useAppContext();
    const config = data.companyConfig;

    const [companyName, setCompanyName] = useState(config.name);
    const [language, setLanguage] = useState(config.language);
    const [userLanguage, setUserLanguage] = useState(currentUser.language || 'it');
    const [profileFirstName, setProfileFirstName] = useState(currentUser.firstName);
    const [profileLastName, setProfileLastName] = useState(currentUser.lastName);
    const [notificationStatus, setNotificationStatus] = useState<'default' | 'granted' | 'denied'>('default');
    
    useEffect(() => { if ('Notification' in window) { setNotificationStatus(Notification.permission); } }, []);

    const handleRequestNotification = () => {
        if ('Notification' in window) {
            Notification.requestPermission().then(permission => setNotificationStatus(permission));
        }
    };
    
    const handleSaveCompany = (e: React.FormEvent) => { e.preventDefault(); handleSaveConfig({ ...config, name: companyName, language }); };
    // FIX: Rename local submit handler and call the renamed context function to fix redeclaration and incorrect recursion.
    const handleProfileSubmit = (e: React.FormEvent) => { e.preventDefault(); onSaveProfile({ ...currentUser, firstName: profileFirstName, lastName: profileLastName, language: userLanguage }); };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">{t('settings.title')}</h2>
            <Card>
                <h3 className="text-xl font-semibold mb-4 border-b pb-2">{t('settings.profile')}</h3>
                {/* FIX: Use the renamed form submission handler. */}
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label htmlFor="profile-firstname" className="block text-sm font-medium text-gray-700">{t('firstName')}</label><input type="text" id="profile-firstname" value={profileFirstName} onChange={e => setProfileFirstName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/></div>
                        <div><label htmlFor="profile-lastname" className="block text-sm font-medium text-gray-700">{t('lastName')}</label><input type="text" id="profile-lastname" value={profileLastName} onChange={e => setProfileLastName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/></div>
                    </div>
                     <div><label htmlFor="user-lang" className="block text-sm font-medium text-gray-700">{t('settings.my_language')}</label><select id="user-lang" value={userLanguage} onChange={e => setUserLanguage(e.target.value as 'it' | 'en')} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white"><option value="it">Italiano</option><option value="en">English</option></select></div>
                     <div className="flex justify-end"><button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('settings.save_settings')}</button></div>
                </form>
            </Card>
            {currentUser.role === UserRole.ADMIN && (
                <Card>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">{t('settings.company_settings')}</h3>
                    <form onSubmit={handleSaveCompany} className="space-y-4">
                         <div><label htmlFor="company-name" className="block text-sm font-medium text-gray-700">{t('settings.company_name')}</label><input type="text" id="company-name" value={companyName} onChange={e => setCompanyName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/></div>
                         <div><label htmlFor="main-lang" className="block text-sm font-medium text-gray-700">{t('settings.main_language')}</label><select id="main-lang" value={language} onChange={e => setLanguage(e.target.value as 'it' | 'en')} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white"><option value="it">Italiano</option><option value="en">English</option></select></div>
                         <div className="flex justify-end"><button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('settings.save_settings')}</button></div>
                    </form>
                </Card>
            )}
            <Card>
                <h3 className="text-xl font-semibold mb-4 border-b pb-2">{t('settings.notifications')}</h3>
                {notificationStatus === 'default' && <button onClick={handleRequestNotification} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">{t('settings.enable_notifications')}</button>}
                {notificationStatus === 'granted' && <p className="text-green-600">{t('settings.notifications_enabled')}</p>}
                {notificationStatus === 'denied' && <p className="text-red-600">{t('settings.notifications_denied')}</p>}
            </Card>
        </div>
    );
};

export default SettingsPage;