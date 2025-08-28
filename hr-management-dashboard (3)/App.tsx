import React, { useState } from 'react';
import { DataProvider, useAppContext } from './context/DataContext';
import { Page, User } from './types';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DashboardPage from './pages/DashboardPage';
import PersonnelPage from './pages/PersonnelPage';
import InventoryPage from './pages/InventoryPage';
import MyItemsPage from './pages/MyItemsPage';
import RequestsPage from './pages/RequestsPage';
import DocumentsPage from './pages/DocumentsPage';
import SettingsPage from './pages/SettingsPage';
import PersonalInfoPage from './pages/PersonalInfoPage';

// Modals
import AddEmployeeModal from './components/modals/AddEmployeeModal';
import NewUserCredentialsModal from './components/modals/NewUserCredentialsModal';
import PersonnelManagementModal from './components/modals/PersonnelManagementModal';
import EmployeeHistoryModal from './components/modals/EmployeeHistoryModal';
import ManageJobTitlesModal from './components/modals/ManageJobTitlesModal';
import ManagePpeModal from './components/modals/ManagePpeModal';
import MeetingRequestModal from './components/modals/MeetingRequestModal';
import ScheduledClosureModal from './components/modals/ScheduledClosureModal';
import LeaveRequestModal from './components/modals/LeaveRequestModal';
import NoticeListModal from './components/modals/NoticeListModal';
import ChatPanel from './components/chat/ChatPanel';
import { IconChatBubble } from './constants';

type ToastMessage = {
  id: number;
  message: string;
  type: 'success' | 'error';
};

const AppContent = () => {
    const { 
        currentUser, 
        handleToggleUser,
        data,
        t, 
        language,
        dashboardStats, 
        dashboardAdminNotices,
        addToast,
        // Handlers
        handleAddEmployee,
        handleUpdateUser,
        handleDeleteUser,
        handleSaveJobTitles,
        handleSaveManagedPpe,
        handleAddItem,
        handleDeliverItems,
        handleApproveDelivery,
        handleUpdateLeaveStatus,
        handleAddLeaveRequest,
        handleUploadDocument,
        handleConfirmReceipt,
        handleSaveConfig,
        handleSaveProfile,
        handleUpdateProfilePicture,
        handleChangePassword,
        handleAddMeeting,
        handleUpdateMeetingResponse,
        handleAddClosure,
        handleMarkNoticesAsRead,
    } = useAppContext();

    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isChatOpen, setChatOpen] = useState(false);

    // MODAL STATES
    const [isAddEmployeeModalOpen, setAddEmployeeModalOpen] = useState(false);
    const [isManageJobTitlesModalOpen, setManageJobTitlesModalOpen] = useState(false);
    const [isManagePpeModalOpen, setManagePpeModalOpen] = useState(false);
    const [isNewUserCredentialsModalOpen, setNewUserCredentialsModalOpen] = useState(false);
    const [newlyCreatedUser, setNewlyCreatedUser] = useState<User | null>(null);
    const [isPersonnelManagementModalOpen, setPersonnelManagementModalOpen] = useState(false);
    const [selectedUserForManagement, setSelectedUserForManagement] = useState<User | null>(null);
    const [isEmployeeHistoryModalOpen, setEmployeeHistoryModalOpen] = useState(false);
    const [selectedUserForHistory, setSelectedUserForHistory] = useState<User | null>(null);
    const [isMeetingRequestModalOpen, setMeetingRequestModalOpen] = useState(false);
    const [isScheduledClosureModalOpen, setScheduledClosureModalOpen] = useState(false);
    const [isLeaveRequestModalOpen, setLeaveRequestModalOpen] = useState(false);
    const [leaveModalMode, setLeaveModalMode] = useState<'request' | 'sickness' | null>(null);
    const [isNoticeListModalOpen, setNoticeListModalOpen] = useState(false);

    const handleNavigate = (page: Page) => setCurrentPage(page);
    const handleLogout = () => addToast('Logged out!');

    const onAddEmployee = (newUser: Omit<User, 'id' | 'profilePictureUrl' | 'sizes' | 'password' | 'language'>) => {
      const createdUser = handleAddEmployee(newUser);
      setNewlyCreatedUser(createdUser);
      setNewUserCredentialsModalOpen(true);
    };

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage 
                    onNavigate={handleNavigate}
                    onOpenClosureModal={() => setScheduledClosureModalOpen(true)}
                    onOpenLeaveModal={(mode) => { setLeaveModalMode(mode); setLeaveRequestModalOpen(true); }}
                    onOpenMeetingModal={() => setMeetingRequestModalOpen(true)}
                    onOpenNoticesModal={() => setNoticeListModalOpen(true)}
                />;
            case 'personnel':
                return <PersonnelPage 
                    onEditUser={(user) => {setSelectedUserForManagement(user); setPersonnelManagementModalOpen(true);}}
                    onAddEmployee={() => setAddEmployeeModalOpen(true)}
                    onOpenHistory={(user) => {setSelectedUserForHistory(user); setEmployeeHistoryModalOpen(true);}}
                />;
            case 'inventoryDPI':
            case 'inventoryAttrezzatura':
                return <InventoryPage 
                    page={currentPage}
                    onManagePpe={() => setManagePpeModalOpen(true)}
                 />;
            case 'myDPI':
            case 'myAttrezzatura':
                 return <MyItemsPage
                    page={currentPage}
                 />
            case 'requests':
                return <RequestsPage 
                    onOpenLeaveModal={(mode) => { setLeaveModalMode(mode); setLeaveRequestModalOpen(true); }}
                />;
            case 'documents':
                 return <DocumentsPage />;
            case 'settings':
                return <SettingsPage />;
            case 'personalInfo':
                return <PersonalInfoPage />;
            default:
                return <div>Page not found</div>;
        }
    };

    return (
        <>
            <div className="flex h-screen bg-gray-100 font-sans">
                <Sidebar 
                    currentPage={currentPage} 
                    onNavigate={handleNavigate} 
                    role={currentUser.role}
                    t={t}
                    isOpen={isSidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Header 
                        user={currentUser} 
                        onToggleUser={handleToggleUser} 
                        onLogout={handleLogout} 
                        config={data.companyConfig}
                        t={t}
                        onMenuClick={() => setSidebarOpen(true)}
                        onNavigate={handleNavigate}
                        activePage={currentPage}
                    />
                    <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 sm:p-6">
                        {renderPage()}
                    </main>
                </div>
            </div>

            {/* MODALS */}
            <AddEmployeeModal 
                isOpen={isAddEmployeeModalOpen}
                onClose={() => setAddEmployeeModalOpen(false)}
                onAddEmployee={onAddEmployee}
                jobTitles={data.jobTitles}
                onManageJobTitles={() => setManageJobTitlesModalOpen(true)}
                t={t}
            />
            <NewUserCredentialsModal
                isOpen={isNewUserCredentialsModalOpen}
                onClose={() => {setNewUserCredentialsModalOpen(false); setNewlyCreatedUser(null);}}
                user={newlyCreatedUser}
                t={t}
            />
             <PersonnelManagementModal
                isOpen={isPersonnelManagementModalOpen}
                onClose={() => setPersonnelManagementModalOpen(false)}
                user={selectedUserForManagement}
                onSave={handleUpdateUser}
                onDelete={handleDeleteUser}
                jobTitles={data.jobTitles}
                onManageJobTitles={() => setManageJobTitlesModalOpen(true)}
                t={t}
            />
             <EmployeeHistoryModal 
                isOpen={isEmployeeHistoryModalOpen}
                onClose={() => setEmployeeHistoryModalOpen(false)}
                user={selectedUserForHistory}
                leaveRequests={data.leaveRequests}
            />
            <ManageJobTitlesModal
                isOpen={isManageJobTitlesModalOpen}
                onClose={() => setManageJobTitlesModalOpen(false)}
                jobTitles={data.jobTitles}
                onSave={handleSaveJobTitles}
                t={t}
            />
             <ManagePpeModal
                isOpen={isManagePpeModalOpen}
                onClose={() => setManagePpeModalOpen(false)}
                managedPpe={data.managedPpe}
                onSave={handleSaveManagedPpe}
                t={t}
            />
             <MeetingRequestModal
                isOpen={isMeetingRequestModalOpen}
                onClose={() => setMeetingRequestModalOpen(false)}
                users={data.users}
                onAddMeeting={handleAddMeeting}
                currentUser={currentUser}
            />
             <ScheduledClosureModal
                isOpen={isScheduledClosureModalOpen}
                onClose={() => setScheduledClosureModalOpen(false)}
                onAddClosure={handleAddClosure}
            />
             <LeaveRequestModal
                isOpen={isLeaveRequestModalOpen}
                onClose={() => setLeaveRequestModalOpen(false)}
                onAddRequest={handleAddLeaveRequest}
                mode={leaveModalMode}
            />
            <NoticeListModal
                isOpen={isNoticeListModalOpen}
                onClose={() => setNoticeListModalOpen(false)}
                notices={currentUser.role === 'admin' ? dashboardAdminNotices : data.notices.filter(n => n.recipientId === currentUser.id)}
                onMarkAsRead={handleMarkNoticesAsRead}
                t={t}
            />
            
            {/* Toasts container */}
            <div className="fixed bottom-5 right-5 z-[100] w-full max-w-xs space-y-2">
                {data.toasts.map(toast => (
                    <div key={toast.id} className={`p-4 rounded-lg shadow-lg text-white ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                        {toast.message}
                    </div>
                ))}
            </div>

            {/* CHAT */}
            <ChatPanel
                isOpen={isChatOpen}
                onClose={() => setChatOpen(false)}
            />

            <button
                onClick={() => setChatOpen(prev => !prev)}
                className="fixed bottom-6 right-6 bg-indigo-600 text-white w-16 h-16 rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex items-center justify-center transition-transform transform hover:scale-110 z-50"
                aria-label={t('chat.title')}
            >
                <IconChatBubble className="w-8 h-8" />
            </button>
        </>
    );
}


const App = () => (
    <DataProvider>
        <AppContent />
    </DataProvider>
);

export default App;