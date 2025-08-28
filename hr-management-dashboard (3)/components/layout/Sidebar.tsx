import React from 'react';
import { Page, UserRole } from '../../types';
import { ADMIN_NAV_ITEMS, EMPLOYEE_NAV_ITEMS, IconSettings } from '../../constants';

interface SidebarProps {
    currentPage: Page;
    onNavigate: (page: Page) => void;
    role: UserRole;
    t: (key: string) => string;
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, role, t, isOpen, onClose }) => {
    const navItems = role === UserRole.ADMIN ? ADMIN_NAV_ITEMS : EMPLOYEE_NAV_ITEMS;

    const handleNavigation = (page: Page) => {
        onNavigate(page);
        onClose();
    }

    return (
        <>
            {/* Overlay for mobile */}
            <div className={`fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}></div>

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 h-full w-64 bg-gray-800 text-white flex flex-col z-40 transform transition-transform md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-4 border-b border-gray-700">
                    <h2 className="text-2xl font-semibold">{t('sidebar.menu')}</h2>
                </div>
                <nav className="flex-1 p-2">
                    <ul>
                        {navItems.map(item => (
                            <li key={item.page}>
                                <a
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); handleNavigation(item.page); }}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-md my-1 transition-colors ${currentPage === item.page ? 'bg-indigo-600' : 'hover:bg-gray-700'}`}
                                >
                                    {React.cloneElement(item.icon, { className: 'w-6 h-6' })}
                                    <span>{t(item.labelKey)}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="p-2 border-t border-gray-700">
                    <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); handleNavigation('settings'); }}
                        className={`flex items-center gap-3 px-4 py-3 rounded-md my-1 transition-colors ${currentPage === 'settings' ? 'bg-indigo-600' : 'hover:bg-gray-700'}`}
                    >
                        <IconSettings />
                        <span>{t('sidebar.settings')}</span>
                    </a>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
