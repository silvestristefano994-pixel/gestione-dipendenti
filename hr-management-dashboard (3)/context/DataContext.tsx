import React, { createContext, useState, useContext, useMemo, useCallback, ReactNode } from 'react';
import { 
    User, UserRole, UserPermission, ItemType, ItemCategory, InventoryItem, DeliveredItem, 
    LeaveType, LeaveStatus, LeaveRequest, AppDocument, CompanyConfig, Meeting,
    ChatConversation, ChatMessage, DeliveryStatus, ScheduledClosure, MeetingStatus,
    Notice, NoticeType, ManagedPpe, PpeLimitPeriod
} from '../types';
import { useTranslations } from '../hooks/useTranslations';
import { translations } from '../translations';

// MOCK DATA CREATION
const createInitialData = () => {
    const adminUser: User = {
        id: 'user_admin_01',
        firstName: 'Mario',
        lastName: 'Rossi',
        email: 'mario.rossi@company.com',
        role: UserRole.ADMIN,
        jobTitle: 'Datore di lavoro',
        department: 'Management',
        gender: 'male',
        profilePictureUrl: 'https://picsum.photos/id/1005/100/100',
        permissions: Object.values(UserPermission),
        password: 'password123',
        language: 'it',
    };

    const employeeUser1: User = {
        id: 'user_employee_01',
        firstName: 'Laura',
        lastName: 'Bianchi',
        email: 'laura.bianchi@company.com',
        role: UserRole.EMPLOYEE,
        jobTitle: 'Operaio Specializzato',
        department: 'Produzione',
        gender: 'female',
        profilePictureUrl: 'https://picsum.photos/id/1011/100/100',
        permissions: [UserPermission.VIEW_COMPANY_CALENDAR, UserPermission.REQUEST_MEETINGS],
        sizes: { "Guanti da Lavoro": "M", "Elmetto di Sicurezza": "M" },
        password: 'password123',
        language: 'it',
    };
    
    const employeeUser2: User = {
        id: 'user_employee_02',
        firstName: 'Luca',
        lastName: 'Verdi',
        email: 'luca.verdi@company.com',
        role: UserRole.EMPLOYEE,
        jobTitle: 'Magazziniere',
        department: 'Logistica',
        gender: 'male',
        profilePictureUrl: 'https://picsum.photos/id/1025/100/100',
        permissions: [UserPermission.DELIVER_PPE],
        sizes: { "Elmetto di Sicurezza": "L" },
        password: 'password123',
        language: 'it',
    };

    return {
        users: [adminUser, employeeUser1, employeeUser2],
        inventory: [
            { id: 'ppe001', name: 'Guanti da Lavoro', supplier: 'Fornitore A', quantity: 80, category: ItemCategory.GLOVES, type: ItemType.PPE, lowStockThreshold: 20, isStockable: true, quantitiesBySize: { 'S': 20, 'M': 45, 'L': 15 } },
            { id: 'ppe002', name: 'Elmetto di Sicurezza', supplier: 'Fornitore B', quantity: 30, category: ItemCategory.OTHER, type: ItemType.PPE, lowStockThreshold: 10, isStockable: true, quantitiesBySize: { 'M': 18, 'L': 12, 'XL': 0 }, additionalDescription: "Modello Z-200" },
            { id: 'eq001', name: 'Trapano a percussione', supplier: 'Makita', quantity: 5, category: ItemCategory.TOOLS, type: ItemType.EQUIPMENT, lowStockThreshold: 2, isStockable: true },
            { id: 'eq002', name: 'Muletto Elettrico', supplier: 'Linde', quantity: 2, category: ItemCategory.OTHER, type: ItemType.EQUIPMENT, lowStockThreshold: 1, isStockable: true },
            { id: 'eq003', name: 'Servizio Esterno Montaggio', supplier: 'Service Partner SRL', quantity: 0, category: ItemCategory.OTHER, type: ItemType.EQUIPMENT, lowStockThreshold: 0, isStockable: false },
        ] as InventoryItem[],
        jobTitles: [ 'Operaio Specializzato', 'Magazziniere', 'Impiegato Amministrativo', 'Responsabile di Produzione', 'Manutentore', 'Capo Squadra', 'Tecnico Qualificato' ],
        deliveries: [
            { deliveryId: 'd001', itemId: 'ppe001', employeeId: 'user_employee_01', date: new Date(2023, 10, 15), quantity: 2, status: DeliveryStatus.APPROVED, size: 'M' },
            { deliveryId: 'd002', itemId: 'eq001', employeeId: 'user_employee_01', date: new Date(), quantity: 1, status: DeliveryStatus.PENDING },
            { deliveryId: 'd003', itemId: 'ppe002', employeeId: 'user_employee_02', date: new Date(), quantity: 1, status: DeliveryStatus.PENDING, size: 'L' },
        ] as DeliveredItem[],
        leaveRequests: [
            { id: 'lr001', employeeId: 'user_employee_01', type: LeaveType.HOLIDAY, startDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 10), endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 14), status: LeaveStatus.APPROVED, reason: 'Vacanze' },
            { id: 'lr002', employeeId: 'user_employee_02', type: LeaveType.SICKNESS, startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 2), endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 4), status: LeaveStatus.APPROVED, reason: 'Influenza' },
            { id: 'lr003', employeeId: 'user_employee_01', type: LeaveType.PERMIT, startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 20), endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 20), status: LeaveStatus.PENDING, reason: 'Visita medica' },
        ] as LeaveRequest[],
        meetings: [ { id: 'm001', title: 'Revisione Trimestrale', participantIds: ['user_admin_01', 'user_employee_01'], startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 25, 10, 0), endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 25, 11, 0), description: 'Analisi performance Q3', requesterId: 'user_admin_01', responses: { 'user_admin_01': MeetingStatus.CONFIRMED, 'user_employee_01': MeetingStatus.PENDING, } } ] as Meeting[],
        scheduledClosures: [
            { id: 'close01', title: 'Festività Natalizie', startDate: new Date(new Date().getFullYear(), 11, 24), endDate: new Date(new Date().getFullYear(), 11, 26), description: 'Chiusura per le festività di Natale.' },
            { id: 'close02', title: 'Ponte 1 Maggio', startDate: new Date(new Date().getFullYear() + 1, 4, 1), endDate: new Date(new Date().getFullYear() + 1, 4, 1), description: 'Chiusura per la Festa dei Lavoratori.' },
        ] as ScheduledClosure[],
        documents: [ { id: 'doc001', name: 'Manuale Sicurezza.pdf', description: 'Manuale aggiornato sulla sicurezza sul lavoro', fileUrl: '#', uploadDate: new Date(2023, 9, 1), assignments: { 'user_employee_01': true, 'user_employee_02': false, } }, ] as AppDocument[],
        conversations: [ { id: 'conv01', participantIds: ['user_admin_01', 'user_employee_01', 'user_employee_02'], isGroup: true, name: 'Team Produzione' }, { id: 'conv02', participantIds: ['user_admin_01', 'user_employee_01'], isGroup: false }, { id: 'conv03', participantIds: ['user_employee_01', 'user_employee_02'], isGroup: false }, ] as ChatConversation[],
        messages: [ { id: 'msg01', conversationId: 'conv02', senderId: 'user_admin_01', timestamp: new Date(Date.now() - 1000 * 60 * 5), text: 'Ciao Laura, tutto bene con il nuovo progetto?' }, { id: 'msg02', conversationId: 'conv02', senderId: 'user_employee_01', timestamp: new Date(Date.now() - 1000 * 60 * 4), text: 'Ciao Mario, sì procede bene! Ho quasi finito.' }, { id: 'msg03', conversationId: 'conv01', senderId: 'user_admin_01', timestamp: new Date(Date.now() - 1000 * 60 * 10), text: 'Buongiorno team, ricordate la riunione di oggi.' }, { id: 'msg04', conversationId: 'conv01', senderId: 'user_employee_02', timestamp: new Date(Date.now() - 1000 * 60 * 9), text: 'Ciao Mario, ricevuto!' }, { id: 'msg05', conversationId: 'conv03', senderId: 'user_employee_01', timestamp: new Date(Date.now() - 1000 * 60 * 2), text: 'Ciao Luca, hai visto il nuovo muletto?' }, ] as ChatMessage[],
        companyConfig: { name: 'Mia Azienda SRL', logoUrl: 'https://tailwindui.com/img/logos/mark.svg?color=indigo&shade=600', language: 'it', } as CompanyConfig,
        notices: [
             { id: 'notice001', recipientId: 'user_employee_01', type: NoticeType.EMPLOYEE_DELIVERY_PENDING, messageKey: 'notice.delivery_pending', messagePayload: {itemName: "Trapano a percussione"}, timestamp: new Date(), isRead: false, relatedData: {deliveryId: 'd002'} },
             { id: 'notice002', recipientId: 'user_employee_02', type: NoticeType.EMPLOYEE_DELIVERY_PENDING, messageKey: 'notice.delivery_pending', messagePayload: {itemName: "Elmetto di Sicurezza"}, timestamp: new Date(), isRead: false, relatedData: {deliveryId: 'd003'} },
             { id: 'notice003', recipientId: 'user_employee_01', type: NoticeType.EMPLOYEE_MEETING_REQUEST, messageKey: 'notice.meeting_request', messagePayload: {meetingTitle: "Revisione Trimestrale", requesterName: "Mario Rossi"}, timestamp: new Date(), isRead: false, relatedData: {meetingId: 'm001'} },
             { id: 'notice004', recipientId: 'user_employee_02', type: NoticeType.EMPLOYEE_DOCUMENT_ASSIGNED, messageKey: 'notice.document_assigned', messagePayload: {docName: "Manuale Sicurezza.pdf"}, timestamp: new Date(), isRead: false, relatedData: {docId: 'doc001'} },
             { id: 'notice005', recipientId: 'admin', type: NoticeType.ADMIN_LEAVE_REQUEST, messageKey: 'notice.admin_leave_request', messagePayload: {employeeName: "Laura Bianchi", leaveType: "Permesso", startDate: new Date().toLocaleDateString(), endDate: new Date().toLocaleDateString()}, timestamp: new Date(), isRead: false, relatedData: {leaveId: 'lr003'} },
        ] as Notice[],
        managedPpe: [ { id: 'mppe001', name: 'Guanti da Lavoro', supplier: 'Fornitore A', limit: 2, period: PpeLimitPeriod.MONTHLY }, { id: 'mppe002', name: 'Elmetto di Sicurezza', supplier: 'Fornitore B', limit: 1, period: PpeLimitPeriod.ANNUAL }, { id: 'mppe003', name: 'Mascherina FFP2', supplier: 'Fornitore C', limit: 10, period: PpeLimitPeriod.WEEKLY }, ] as ManagedPpe[],
    };
};

type AppDataType = ReturnType<typeof createInitialData>;

type ToastMessage = {
  id: number;
  message: string;
  type: 'success' | 'error';
};

interface AppContextType {
    data: AppDataType & { toasts: ToastMessage[] };
    currentUser: User;
    setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
    t: (key: string, placeholders?: Record<string, string | number>) => string;
    language: 'it' | 'en';
    dashboardStats: { pendingRequests: number; sicknessCertificates: number; newNotices: number; totalEmployees: number; };
    dashboardAdminNotices: Notice[];
    addToast: (message: string, type?: 'success' | 'error') => void;
    // Data Handlers
    handleToggleUser: () => void;
    handleAddEmployee: (newUser: Omit<User, 'id' | 'profilePictureUrl' | 'sizes' | 'password' | 'language'>) => User;
    handleUpdateUser: (updatedUser: User) => void;
    handleDeleteUser: (userId: string) => void;
    handleSaveJobTitles: (newJobTitles: string[]) => void;
    handleSaveManagedPpe: (newPpeList: ManagedPpe[]) => void;
    handleAddItem: (item: Omit<InventoryItem, 'id' | 'type'>, itemType: ItemType) => void;
    handleRestockItem: (itemId: string, quantityToAdd: number, size?: string) => void;
    handleDeliverItems: (deliveries: Omit<DeliveredItem, 'deliveryId' | 'date'>[]) => void;
    handleApproveDelivery: (deliveryId: string) => void;
    handleUpdateLeaveStatus: (requestId: string, newStatus: LeaveStatus) => void;
    handleAddLeaveRequest: (request: Omit<LeaveRequest, 'id' | 'status' | 'employeeId'>) => void;
    handleUploadDocument: (doc: Omit<AppDocument, 'id' | 'uploadDate'>) => void;
    handleConfirmReceipt: (docId: string) => void;
    handleSaveConfig: (newConfig: CompanyConfig) => void;
    handleSaveProfile: (updatedUser: User) => void;
    handleUpdateProfilePicture: (newPictureUrl: string) => void;
    handleChangePassword: (currentPass: string, newPass: string) => void;
    handleAddMeeting: (meeting: Pick<Meeting, 'title' | 'participantIds' | 'startDate' | 'endDate'>) => void;
    handleUpdateMeetingResponse: (meetingId: string, response: MeetingStatus) => void;
    handleAddClosure: (closure: Omit<ScheduledClosure, 'id'>) => void;
    handleMarkNoticesAsRead: (noticeIds: string[]) => void;
    handleSendMessage: (conversationId: string, text?: string, file?: { name: string; type: string; url: string; }) => void;
    handleCreateConversation: (participantIds: string[]) => ChatConversation;
    handleCreateGroup: (participantIds: string[], groupName: string) => ChatConversation;
    handleReportDeliveryIssue: (deliveryId: string, reason: string, description: string, recipientIds: string[]) => void;
    handleSaveMySizes: (newSizes: { [key: string]: string; }) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [data, setData] = useState(() => ({ ...createInitialData(), toasts: [] as ToastMessage[] }));
    const [currentUser, setCurrentUser] = useState<User>(data.users[0]);

    const { t, language } = useTranslations(currentUser.language || data.companyConfig.language);

    const addToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        const id = Date.now();
        setData(prev => ({ ...prev, toasts: [...prev.toasts, { id, message, type }] }));
        setTimeout(() => setData(prev => ({...prev, toasts: prev.toasts.filter(t => t.id !== id)})), 5000);
    }, []);

    const addNotice = useCallback((noticeDetails: Omit<Notice, 'id' | 'timestamp' | 'isRead'>) => {
        const newNotice: Notice = {
            ...noticeDetails,
            id: `notice_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            timestamp: new Date(),
            isRead: false,
        };
        setData(prev => ({ ...prev, notices: [newNotice, ...prev.notices] }));
    }, []);

    const markNoticeAsReadByRelatedId = useCallback((relatedDataType: 'deliveryId' | 'docId' | 'meetingId', relatedId: string) => {
        setData(prev => {
            const noticeToUpdate = prev.notices.find(n => n.relatedData?.[relatedDataType] === relatedId && n.recipientId === currentUser.id);
            if (noticeToUpdate) {
                return { ...prev, notices: prev.notices.map(n => n.id === noticeToUpdate.id ? { ...n, isRead: true } : n) }
            }
            return prev;
        });
    }, [currentUser.id]);
    
    // --- DATA HANDLERS ---
    const handleToggleUser = () => {
        setCurrentUser(prev => {
            if (prev.role === UserRole.ADMIN) return data.users.find(u => u.role === UserRole.EMPLOYEE)!;
            return data.users.find(u => u.role === UserRole.ADMIN)!;
        });
    };
    
    const handleAddEmployee = (newUser: Omit<User, 'id' | 'profilePictureUrl' | 'sizes' | 'password' | 'language'>) => {
        const createdUser: User = {
            ...newUser,
            id: `user_${Date.now()}`,
            profilePictureUrl: `https://picsum.photos/seed/${Date.now()}/100/100`,
            password: 'password123',
            language: 'it',
        };
        setData(prev => ({ ...prev, users: [...prev.users, createdUser] }));
        addToast(t('toast.employee_added'));
        return createdUser;
    };

    const handleUpdateUser = (updatedUser: User) => {
        setData(prev => ({ ...prev, users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u) }));
        addToast('Dipendente aggiornato.');
    };

    const handleDeleteUser = (userId: string) => {
        setData(prev => ({ ...prev, users: prev.users.filter(u => u.id !== userId) }));
        addToast(t('toast.employee_deleted'), 'error');
    };

    const handleSaveJobTitles = (newJobTitles: string[]) => {
        setData(prev => ({ ...prev, jobTitles: newJobTitles }));
        addToast(t('toast.job_titles_updated'));
    };
    
    const handleSaveManagedPpe = (newPpeList: ManagedPpe[]) => {
        setData(prev => ({ ...prev, managedPpe: newPpeList }));
        addToast(t('toast.ppe_list_updated'));
    };

    const handleAddItem = (item: Omit<InventoryItem, 'id' | 'type'>, itemType: ItemType) => {
        const newItem: InventoryItem = { ...item, id: `item_${Date.now()}`, type: itemType };
        setData(prev => ({ ...prev, inventory: [...prev.inventory, newItem] }));
        addToast('Articolo aggiunto.');
    };

    const handleRestockItem = useCallback((itemId: string, quantityToAdd: number, size?: string) => {
        if (quantityToAdd <= 0) return;
        setData(prev => {
            const newInventory = prev.inventory.map(item => {
                if (item.id === itemId) {
                    const updatedItem = { ...item, quantity: item.quantity + quantityToAdd };
                    if (size && updatedItem.quantitiesBySize) {
                        updatedItem.quantitiesBySize[size] = (updatedItem.quantitiesBySize[size] || 0) + quantityToAdd;
                    }
                    return updatedItem;
                }
                return item;
            });
            return { ...prev, inventory: newInventory };
        });
        addToast(t('toast.stock_updated'));
    }, [addToast, t]);

    const handleDeliverItems = (deliveries: Omit<DeliveredItem, 'deliveryId' | 'date'>[]) => {
        const newDeliveries: DeliveredItem[] = deliveries.map(d => ({ ...d, deliveryId: `del_${Date.now()}_${Math.random()}`, date: new Date() }));
        
        setData(prev => {
            const updatedInventory = [...prev.inventory];
            newDeliveries.forEach(delivery => {
                const itemIndex = updatedInventory.findIndex(i => i.id === delivery.itemId);
                if (itemIndex > -1) {
                    const item = updatedInventory[itemIndex];
                    if (item.isStockable) {
                        item.quantity -= delivery.quantity;
                        if (delivery.size && item.quantitiesBySize) {
                            item.quantitiesBySize[delivery.size] -= delivery.quantity;
                        }
                    }
                }
            });

            return { 
                ...prev, 
                deliveries: [...prev.deliveries, ...newDeliveries],
                inventory: updatedInventory
            };
        });

        addToast('Consegna registrata.');
        newDeliveries.forEach(delivery => {
            const item = data.inventory.find(i => i.id === delivery.itemId);
            addNotice({
                recipientId: delivery.employeeId, type: NoticeType.EMPLOYEE_DELIVERY_PENDING, messageKey: 'notice.delivery_pending',
                messagePayload: { itemName: item?.name || 'N/A', itemType: item?.type || '' }, relatedData: { deliveryId: delivery.deliveryId }
            });
        });
    };

    const handleApproveDelivery = (deliveryId: string) => {
        setData(prev => ({...prev, deliveries: prev.deliveries.map(d => d.deliveryId === deliveryId ? { ...d, status: DeliveryStatus.APPROVED } : d)}));
        addToast('Consegna approvata.');
        markNoticeAsReadByRelatedId('deliveryId', deliveryId);
        const delivery = data.deliveries.find(d => d.deliveryId === deliveryId);
        if (delivery) {
            const item = data.inventory.find(i => i.id === delivery.itemId);
            const employee = data.users.find(u => u.id === delivery.employeeId);
            addNotice({
                recipientId: 'admin', type: NoticeType.ADMIN_DELIVERY_CONFIRMED, messageKey: 'notice.admin_delivery_confirmed',
                messagePayload: { employeeName: employee ? `${employee.firstName} ${employee.lastName}` : 'N/A', itemName: item?.name || 'N/A' },
                relatedData: { deliveryId: delivery.deliveryId }
            });
        }
    };

    const handleUpdateLeaveStatus = (requestId: string, newStatus: LeaveStatus) => {
        let updatedRequest: LeaveRequest | undefined;
        setData(prev => {
            const newRequests = prev.leaveRequests.map(r => {
                if (r.id === requestId) { updatedRequest = { ...r, status: newStatus }; return updatedRequest; }
                return r;
            });
            return { ...prev, leaveRequests: newRequests };
        });
        addToast(t('toast.request_status_updated'));
        if (updatedRequest) {
            addNotice({
                recipientId: updatedRequest.employeeId,
                type: newStatus === LeaveStatus.APPROVED ? NoticeType.EMPLOYEE_LEAVE_APPROVED : NoticeType.EMPLOYEE_LEAVE_REJECTED,
                messageKey: newStatus === LeaveStatus.APPROVED ? 'notice.leave_approved' : 'notice.leave_rejected',
                messagePayload: { leaveType: updatedRequest.type }, relatedData: { leaveId: updatedRequest.id }
            });

            if (newStatus === LeaveStatus.APPROVED && (updatedRequest.type === LeaveType.HOLIDAY || updatedRequest.type === LeaveType.PERMIT)) {
                const employeeOnLeave = data.users.find(u => u.id === updatedRequest!.employeeId);
                if (employeeOnLeave) {
                    const colleagues = data.users.filter(u => u.id !== employeeOnLeave.id && u.role === UserRole.EMPLOYEE && u.permissions.includes(UserPermission.VIEW_COMPANY_CALENDAR));
                    colleagues.forEach(colleague => {
                        addNotice({
                            recipientId: colleague.id,
                            type: NoticeType.EMPLOYEE_COLLEAGUE_LEAVE_APPROVED,
                            messageKey: 'notice.colleague_leave_approved',
                            messagePayload: { 
                                employeeName: `${employeeOnLeave.firstName} ${employeeOnLeave.lastName}`,
                                leaveType: updatedRequest!.type,
                                startDate: updatedRequest!.startDate.toLocaleDateString(language), 
                                endDate: updatedRequest!.endDate.toLocaleDateString(language), 
                            },
                            relatedData: { leaveId: updatedRequest!.id }
                        });
                    });
                }
            }
            
            if (newStatus === LeaveStatus.APPROVED && updatedRequest.type === LeaveType.SICKNESS) {
                const sickEmployee = data.users.find(u => u.id === updatedRequest!.employeeId);
                if (sickEmployee) {
                    const colleagues = data.users.filter(u => u.id !== sickEmployee.id && u.role === UserRole.EMPLOYEE && u.permissions.includes(UserPermission.VIEW_COMPANY_CALENDAR));
                    colleagues.forEach(colleague => {
                        addNotice({
                            recipientId: colleague.id, type: NoticeType.EMPLOYEE_COLLEAGUE_SICK, messageKey: 'notice.colleague_sick',
                            messagePayload: { colleagueName: `${sickEmployee.firstName} ${sickEmployee.lastName}`, startDate: updatedRequest!.startDate.toLocaleDateString(language), endDate: updatedRequest!.endDate.toLocaleDateString(language), },
                            relatedData: { leaveId: updatedRequest!.id }
                        });
                    });
                }
            }
        }
    };

     const handleAddLeaveRequest = (request: Omit<LeaveRequest, 'id' | 'status' | 'employeeId'>) => {
        const newRequest: LeaveRequest = { ...request, id: `lr_${Date.now()}`, status: LeaveStatus.PENDING, employeeId: currentUser.id };
        setData(prev => ({ ...prev, leaveRequests: [...prev.leaveRequests, newRequest] }));
        addToast('Richiesta inviata.');
        addNotice({
            recipientId: 'admin', type: NoticeType.ADMIN_LEAVE_REQUEST, messageKey: 'notice.admin_leave_request',
            messagePayload: { employeeName: `${currentUser.firstName} ${currentUser.lastName}`, leaveType: newRequest.type, startDate: newRequest.startDate.toLocaleDateString(language), endDate: newRequest.endDate.toLocaleDateString(language) },
            relatedData: { leaveId: newRequest.id }
        });
    };

    const handleUploadDocument = (doc: Omit<AppDocument, 'id' | 'uploadDate'>) => {
        const newDoc: AppDocument = { ...doc, id: `doc_${Date.now()}`, uploadDate: new Date() };
        setData(prev => ({ ...prev, documents: [...prev.documents, newDoc] }));
        addToast('Documento caricato.');
        Object.keys(newDoc.assignments).forEach(employeeId => {
            addNotice({
                recipientId: employeeId, type: NoticeType.EMPLOYEE_DOCUMENT_ASSIGNED, messageKey: 'notice.document_assigned',
                messagePayload: { docName: newDoc.name }, relatedData: { docId: newDoc.id }
            });
        });
    };

    const handleConfirmReceipt = (docId: string) => {
        setData(prev => ({ ...prev, documents: prev.documents.map(doc => doc.id === docId ? { ...doc, assignments: { ...doc.assignments, [currentUser.id]: true } } : doc) }));
        addToast('Ricezione confermata.');
        markNoticeAsReadByRelatedId('docId', docId);
    };
    
    const handleSaveConfig = (newConfig: CompanyConfig) => {
        setData(prev => ({ ...prev, companyConfig: newConfig }));
        addToast(t('toast.settings_saved'));
    };

    const handleSaveProfile = (updatedUser: User) => {
        setCurrentUser(updatedUser);
        setData(prev => ({ ...prev, users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u) }));
        addToast('Profilo aggiornato.');
    };

    const handleUpdateProfilePicture = (newPictureUrl: string) => {
        const updatedUser = { ...currentUser, profilePictureUrl: newPictureUrl };
        setCurrentUser(updatedUser);
        setData(prev => ({ ...prev, users: prev.users.map(u => u.id === currentUser.id ? updatedUser : u) }));
        addToast(t('toast.photo_updated'));
    };
    
    const handleChangePassword = (currentPass: string, newPass: string) => {
        if (currentPass !== currentUser.password) { addToast(t('toast.incorrect_password'), 'error'); return; }
        const updatedUser = { ...currentUser, password: newPass };
        setCurrentUser(updatedUser);
        setData(prev => ({ ...prev, users: prev.users.map(u => u.id === currentUser.id ? updatedUser : u) }));
        addToast(t('toast.password_updated'));
    };

    const handleAddMeeting = (meeting: Pick<Meeting, 'title' | 'participantIds' | 'startDate' | 'endDate'>) => {
        const admin = data.users.find(u => u.role === UserRole.ADMIN);
        const finalParticipants = [...new Set([currentUser.id, ...(admin ? [admin.id] : []), ...meeting.participantIds])];
        const newMeeting: Meeting = {
            ...meeting, id: `meet_${Date.now()}`, requesterId: currentUser.id, participantIds: finalParticipants,
            responses: finalParticipants.reduce((acc, id) => ({ ...acc, [id]: id === currentUser.id ? MeetingStatus.CONFIRMED : MeetingStatus.PENDING }), {})
        };
        setData(prev => ({ ...prev, meetings: [...prev.meetings, newMeeting] }));
        addToast('Richiesta di riunione inviata.');
        const requester = data.users.find(u => u.id === newMeeting.requesterId);
        newMeeting.participantIds.forEach(participantId => {
            if (participantId !== currentUser.id) {
                addNotice({
                    recipientId: participantId, type: NoticeType.EMPLOYEE_MEETING_REQUEST, messageKey: 'notice.meeting_request',
                    messagePayload: { meetingTitle: newMeeting.title, requesterName: requester ? `${requester.firstName} ${requester.lastName}` : 'N/A' },
                    relatedData: { meetingId: newMeeting.id }
                });
            }
        });
    };

    const handleUpdateMeetingResponse = (meetingId: string, response: MeetingStatus) => {
        setData(prev => ({ ...prev, meetings: prev.meetings.map(m => m.id === meetingId ? { ...m, responses: { ...m.responses, [currentUser.id]: response } } : m) }));
        addToast(response === MeetingStatus.CONFIRMED ? t('toast.meeting_accepted') : t('toast.meeting_declined'));
        markNoticeAsReadByRelatedId('meetingId', meetingId);
    };

    const handleAddClosure = (closure: Omit<ScheduledClosure, 'id'>) => {
        const newClosure: ScheduledClosure = { ...closure, id: `close_${Date.now()}` };
        setData(prev => ({ ...prev, scheduledClosures: [...prev.scheduledClosures, newClosure] }));
        addToast('Chiusura programmata aggiunta.');
    };

    const handleMarkNoticesAsRead = (noticeIds: string[]) => {
        setData(prev => ({ ...prev, notices: prev.notices.map(n => noticeIds.includes(n.id) ? { ...n, isRead: true } : n) }));
    };

    const handleSendMessage = useCallback((conversationId: string, text?: string, file?: { name: string; type: string; url: string; }) => {
        const newMessage: ChatMessage = {
            id: `msg_${Date.now()}`,
            conversationId,
            senderId: currentUser.id,
            timestamp: new Date(),
            text: text,
            file: file,
        };
        setData(prev => ({ ...prev, messages: [...prev.messages, newMessage] }));
    }, [currentUser.id]);

    const handleCreateConversation = useCallback((participantIds: string[]): ChatConversation => {
        const newConversation: ChatConversation = {
            id: `conv_${Date.now()}`,
            participantIds: [...new Set([currentUser.id, ...participantIds])],
            isGroup: false,
        };
        setData(prev => ({ ...prev, conversations: [...prev.conversations, newConversation] }));
        addToast(t('toast.chat_created'));
        return newConversation;
    }, [currentUser.id, addToast, t]);

    const handleCreateGroup = useCallback((participantIds: string[], groupName: string): ChatConversation => {
        const newConversation: ChatConversation = {
            id: `conv_group_${Date.now()}`,
            participantIds: [...new Set([currentUser.id, ...participantIds])],
            isGroup: true,
            name: groupName,
        };
        setData(prev => ({ ...prev, conversations: [...prev.conversations, newConversation] }));
        addToast(t('toast.group_created'));
        return newConversation;
    }, [currentUser.id, addToast, t]);
    
    const handleReportDeliveryIssue = useCallback((deliveryId: string, reason: string, description: string, recipientIds: string[]) => {
        let reportedDelivery: DeliveredItem | undefined;
        setData(prev => {
            const newDeliveries = prev.deliveries.map(d => {
                if (d.deliveryId === deliveryId) {
                    reportedDelivery = { ...d, issue: { reason, description } };
                    return reportedDelivery;
                }
                return d;
            });
            return { ...prev, deliveries: newDeliveries };
        });

        addToast(t('toast.report_sent'));
        
        if (reportedDelivery) {
            const item = data.inventory.find(i => i.id === reportedDelivery!.itemId);
            const employee = data.users.find(u => u.id === reportedDelivery!.employeeId);

            const recipients = recipientIds.length > 0 ? recipientIds : ['admin'];

            recipients.forEach(recipientId => {
                addNotice({
                    recipientId: recipientId,
                    type: NoticeType.ADMIN_DELIVERY_ISSUE_REPORTED,
                    messageKey: 'notice.admin_delivery_issue',
                    messagePayload: {
                        employeeName: employee ? `${employee.firstName} ${employee.lastName}` : 'N/A',
                        itemName: item?.name || 'N/A',
                        reason: reason
                    },
                    relatedData: { deliveryId: reportedDelivery!.deliveryId }
                });
            });
            
            markNoticeAsReadByRelatedId('deliveryId', deliveryId);
        }
    }, [addToast, t, data.inventory, data.users, addNotice, markNoticeAsReadByRelatedId]);

    const handleSaveMySizes = useCallback((newSizes: { [key: string]: string }) => {
        const updatedUser = { ...currentUser, sizes: newSizes };
        setCurrentUser(updatedUser);
        setData(prev => ({
            ...prev,
            users: prev.users.map(u => u.id === currentUser.id ? updatedUser : u)
        }));
        addToast(t('toast.sizes_saved'));
    }, [currentUser, addToast, t]);

    const dashboardAdminNotices = useMemo(() => data.notices.filter(n => n.recipientId === 'admin' && n.type !== NoticeType.ADMIN_LEAVE_REQUEST), [data.notices]);

    const dashboardStats = useMemo(() => {
        const today = new Date();
        const newNoticesCount = currentUser.role === UserRole.ADMIN
            ? dashboardAdminNotices.filter(n => !n.isRead).length
            : data.notices.filter(n => !n.isRead && n.recipientId === currentUser.id).length;

        return {
            totalEmployees: data.users.filter(u => u.role === UserRole.EMPLOYEE).length,
            pendingRequests: data.leaveRequests.filter(r => r.status === LeaveStatus.PENDING).length,
            sicknessCertificates: data.leaveRequests.filter(r => r.type === LeaveType.SICKNESS && r.status === LeaveStatus.APPROVED && r.startDate <= today && r.endDate >= today).length,
            newNotices: newNoticesCount,
        };
    }, [data.users, data.leaveRequests, data.notices, currentUser.id, currentUser.role, dashboardAdminNotices]);

    const value = {
        data: { ...data },
        currentUser,
        setCurrentUser,
        t,
        language,
        dashboardStats,
        dashboardAdminNotices,
        addToast,
        handleToggleUser,
        handleAddEmployee,
        handleUpdateUser,
        handleDeleteUser,
        handleSaveJobTitles,
        handleSaveManagedPpe,
        handleAddItem,
        handleRestockItem,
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
        handleSendMessage,
        handleCreateConversation,
        handleCreateGroup,
        handleReportDeliveryIssue,
        handleSaveMySizes,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within a DataProvider');
    }
    return context;
};