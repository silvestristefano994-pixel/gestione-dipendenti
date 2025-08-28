import React from 'react';
import { User, UserRole, CompanyConfig, Page } from '../../types';
import { IconMenu, IconDashboard, IconLogout } from '../../constants';

interface HeaderProps {
    user: User;
    onToggleUser: () => void;
    onLogout: () => void;
    config: CompanyConfig;
    t: (key: string) => string;
    onMenuClick: () => void;
    onNavigate: (page: Page) => void;
    activePage: Page;
}

const Header: React.FC<HeaderProps> = ({ user, onToggleUser, onLogout, config, t, onMenuClick, onNavigate }) => {
    const fullName = `${user.firstName} ${user.lastName}`;
    return (
        <header className="bg-white shadow-sm p-4 flex justify-between items-center z-20 shrink-0">
            <div className="flex items-center gap-4">
                <button onClick={onMenuClick} className="md:hidden text-gray-600">
                    <IconMenu className="w-6 h-6"/>
                </button>
                <button onClick={() => onNavigate('dashboard')} title={t('header.dashboard_return')} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full">
                    <IconDashboard className="w-6 h-6" />
                </button>
                <img src={config.logoUrl} alt="Logo" className="h-10 w-auto" />
                <h1 className="text-xl md:text-2xl font-bold text-gray-800 hidden sm:block">{config.name}</h1>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
                <button onClick={onToggleUser} className="hidden md:block text-sm bg-gray-200 px-3 py-1 rounded-full hover:bg-gray-300 transition" title="Switch User Role (Dev Tool)">
                    {user.role === UserRole.ADMIN ? t('header.switch_to_employee') : t('header.switch_to_admin')}
                </button>
                <span className="text-gray-600 font-medium hidden sm:block">{fullName}</span>
                <img src={user.profilePictureUrl} alt={fullName} className="w-10 h-10 rounded-full" />
                <button onClick={onLogout} title={t('header.logout')} className="text-gray-500 hover:text-indigo-600"><IconLogout /></button>
            </div>
        </header>
    );
};

export default Header;
