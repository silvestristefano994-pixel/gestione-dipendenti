

import React, { useMemo, useState, useCallback } from 'react';
import { LeaveRequest, Meeting, ScheduledClosure, User, UserRole, LeaveStatus, LeaveType, MeetingStatus, Notice, NoticeType, Page, UserPermission, ItemType } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';
import { ADMIN_QUICK_ACTIONS, EMPLOYEE_QUICK_ACTIONS, IconBuildingOffice, IconBriefcase, IconCheck, IconDashboard, IconMedical, IconRequests, IconUsers, IconBell, IconIdCard } from '../constants';
import ReportDeliveryModal from '../components/modals/ReportDeliveryModal';

const InteractiveCalendar: React.FC<{ 
    requests: LeaveRequest[], 
    users: User[], 
    meetings: Meeting[], 
    closures: ScheduledClosure[],
    currentUser: User,
    t: (key: string, placeholders?: Record<string, string | number>) => string,
    language: 'it' | 'en',
}> = ({ requests, users, meetings, closures, t, language }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [filters, setFilters] = useState<Record<string, boolean>>({
        [LeaveType.HOLIDAY]: true, [LeaveType.SICKNESS]: true, 'MEETING': true, 'CLOSURE': true, 'PENDING': true,
    });
    const [isFilterOpen, setFilterOpen] = useState(false);
    
    type CalendarEventType = LeaveType | 'MEETING' | 'CLOSURE';
    type CalendarDisplayEvent = { id: string; displayText: string; type: CalendarEventType; tooltip: string; status?: LeaveStatus; };

    const handleFilterChange = (type: string) => setFilters(prev => ({ ...prev, [type]: !prev[type] }));
    const goToPreviousMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const goToNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

    const daysOfWeek = useMemo(() => {
      const format = new Intl.DateTimeFormat(language, { weekday: 'short' });
      return Array.from({ length: 7 }, (_, i) => format.format(new Date(2024, 0, i + (language === 'it' ? 0 : 1))));
    }, [language]);
    
    const { monthDays, firstDayOfMonth } = useMemo(() => {
        const year = currentDate.getFullYear(); const month = currentDate.getMonth();
        let firstDay = new Date(year, month, 1).getDay();
        if (language === 'it') { firstDay = (firstDay === 0) ? 6 : firstDay - 1; }
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));
        return { monthDays: days, firstDayOfMonth: firstDay };
    }, [currentDate, language]);

    const getEventsForDay = useCallback((day: Date) => {
        const dayEvents: CalendarDisplayEvent[] = [];
        requests.forEach(req => {
            if (req.status === LeaveStatus.PENDING && !filters['PENDING']) return;
            if (req.status !== LeaveStatus.PENDING) {
                const isHolidayPermit = req.type === LeaveType.HOLIDAY || req.type === LeaveType.PERMIT;
                if (isHolidayPermit && !filters[LeaveType.HOLIDAY]) return;
                if (!isHolidayPermit && !filters[req.type]) return;
            }
            const reqStart = new Date(req.startDate); reqStart.setHours(0,0,0,0);
            const reqEnd = new Date(req.endDate); reqEnd.setHours(23,59,59,999);
            if (day >= reqStart && day <= reqEnd) {
                const user = users.find(u => u.id === req.employeeId);
                const userName = user ? `${user.firstName} ${user.lastName}` : 'Sconosciuto';
                dayEvents.push({ id: req.id, displayText: userName, type: req.type, status: req.status, tooltip: t('calendar.event_tooltip_leave', { name: userName, status: req.status, type: req.type, startDate: req.startDate.toLocaleDateString(language), endDate: req.endDate.toLocaleDateString(language) }) });
            }
        });
        meetings.forEach(meet => {
             if (!filters['MEETING']) return;
             const confirmedCount = Object.values(meet.responses).filter(r => r === MeetingStatus.CONFIRMED).length;
             if (!(meet.participantIds.length > 1 ? confirmedCount >= 2 : confirmedCount >= 1)) return;
             const meetStart = new Date(meet.startDate); meetStart.setHours(0,0,0,0);
             const meetEnd = new Date(meet.endDate); meetEnd.setHours(23,59,59,999);
             if(day >= meetStart && day <= meetEnd) {
                const participants = meet.participantIds.map(id => { const user = users.find(u => u.id === id); return user ? `${user.firstName} ${user.lastName}` : ''; }).filter(Boolean).join(', ');
                dayEvents.push({ id: meet.id, displayText: meet.title, type: 'MEETING', tooltip: t('calendar.event_tooltip_meeting', { title: meet.title, participants: participants, startTime: meet.startDate.toLocaleTimeString(language, {hour: '2-digit', minute:'2-digit'}), endTime: meet.endDate.toLocaleTimeString(language, {hour: '2-digit', minute:'2-digit'}) }) });
             }
        });
        closures.forEach(closure => {
            if (!filters['CLOSURE']) return;
            const closureStart = new Date(closure.startDate); closureStart.setHours(0,0,0,0);
            const closureEnd = new Date(closure.endDate); closureEnd.setHours(23,59,59,999);
            if (day >= closureStart && day <= closureEnd) {
                dayEvents.push({ id: closure.id, displayText: closure.title, type: 'CLOSURE', tooltip: t('calendar.event_tooltip_closure', { title: closure.title, description: closure.description || 'N/A' }) });
            }
        });
        return dayEvents;
    }, [requests, meetings, users, closures, filters, t, language]);
    
    const getEventTypeStyle = (type: CalendarEventType, status?: LeaveStatus) => {
        let style = { color: 'bg-gray-500', icon: null as React.ReactElement | null };
        switch(type) {
            case LeaveType.HOLIDAY: case LeaveType.PERMIT: style = { color: 'bg-blue-500 hover:bg-blue-600', icon: <IconRequests className="w-3 h-3 mr-1"/> }; break;
            case LeaveType.SICKNESS: style = { color: 'bg-red-500 hover:bg-red-600', icon: <IconMedical className="w-3 h-3 mr-1"/> }; break;
            case 'MEETING': style = { color: 'bg-purple-500 hover:bg-purple-600', icon: <IconBriefcase className="w-3 h-3 mr-1"/> }; break;
            case 'CLOSURE': style = { color: 'bg-gray-700 hover:bg-gray-800', icon: <IconBuildingOffice className="w-3 h-3 mr-1"/> }; break;
        }
        if (status === LeaveStatus.PENDING) style.color = 'bg-yellow-500 hover:bg-yellow-600';
        return style;
    };
    
    const legendItems = [
        { type: LeaveType.HOLIDAY, labelKey: 'calendar.legend_holiday' }, { type: LeaveType.SICKNESS, labelKey: 'calendar.legend_sickness' },
        { type: 'MEETING', labelKey: 'calendar.legend_meeting' }, { type: 'CLOSURE', labelKey: 'calendar.legend_closure' },
    ];
    
    return (
        <Card className="col-span-1 lg:col-span-2">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4 sm:gap-0">
                <h3 className="text-xl font-semibold">{t('dashboard.team_calendar')}</h3>
                <div className="flex items-center gap-4">
                    <button onClick={goToPreviousMonth} className="p-1 rounded-full hover:bg-gray-100">&lt;</button>
                    <span className="font-bold text-lg w-40 text-center">{currentDate.toLocaleString(language, { month: 'long', year: 'numeric' })}</span>
                    <button onClick={goToNextMonth} className="p-1 rounded-full hover:bg-gray-100">&gt;</button>
                </div>
            </div>
            <div className="relative mb-4">
                <button onClick={() => setFilterOpen(!isFilterOpen)} className="flex items-center justify-between w-full px-4 py-2 text-sm font-medium text-left text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus-visible:ring focus-visible:ring-purple-500 focus-visible:ring-opacity-75">
                    <span>{t('calendar.filters')}</span>
                    <svg className={`w-5 h-5 transition-transform ${isFilterOpen ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                {isFilterOpen && (
                    <div className="mt-2 p-4 bg-white rounded-md shadow-lg grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {[
                            {id: LeaveType.HOLIDAY, label: 'calendar.filter_holidays', color: 'blue'},
                            {id: 'PENDING', label: 'calendar.filter_pending_leaves', color: 'yellow'},
                            {id: LeaveType.SICKNESS, label: 'calendar.filter_sickness', color: 'red'},
                            {id: 'MEETING', label: 'calendar.filter_meetings', color: 'purple'},
                            {id: 'CLOSURE', label: 'calendar.filter_closures', color: 'gray'},
                        ].map(f => (
                            <div className="flex items-center" key={f.id}>
                                <input type="checkbox" id={`filter-${f.id}`} checked={filters[f.id]} onChange={() => handleFilterChange(f.id)} className={`h-4 w-4 rounded border-gray-300 text-${f.color}-600 focus:ring-${f.color}-500`}/>
                                <label htmlFor={`filter-${f.id}`} className="ml-2 text-sm text-gray-600">{t(f.label)}</label>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-500 mb-4 border-b pb-4">
                {legendItems.map(item => {
                    const style = getEventTypeStyle(item.type as CalendarEventType);
                    return (
                        <div key={item.labelKey} className="flex items-center gap-1.5">
                            <div className={`w-3 h-3 rounded-sm ${style.color}`}></div>{style.icon}<span>{t(item.labelKey)}</span>
                        </div>
                    );
                })}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
                {daysOfWeek.map(day => <div key={day} className="font-bold text-sm text-gray-500 py-2">{day}</div>)}
                {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`}></div>)}
                {monthDays.map(day => {
                    const events = getEventsForDay(day);
                    const isToday = new Date().toDateString() === day.toDateString();
                    return (
                        <div key={day.toString()} className={`border rounded-md p-1 min-h-[120px] flex flex-col text-left ${isToday ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 md:bg-white'}`}>
                            <span className={`font-semibold self-center ${isToday ? 'bg-indigo-600 text-white rounded-full flex items-center justify-center w-6 h-6' : 'text-gray-700'}`}>{day.getDate()}</span>
                            <div className="mt-1 space-y-1 overflow-y-auto text-xs flex-1">
                                {events.map(event => {
                                    const style = getEventTypeStyle(event.type, event.status);
                                    const eventClasses = `p-1 rounded text-white truncate cursor-pointer transition-colors flex items-center ${style.color} ${event.status === LeaveStatus.PENDING ? 'ring-2 ring-offset-1 ring-yellow-400' : ''}`;
                                    return (
                                        <div key={event.id} title={event.tooltip} className={eventClasses}>
                                            {style.icon}
                                            <span className="flex-1 truncate">{event.displayText} {event.status === LeaveStatus.PENDING && t('calendar.pending_tooltip')}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </Card>
    );
};

interface DashboardPageProps {
    onNavigate: (page: Page) => void;
    onOpenClosureModal: () => void;
    onOpenLeaveModal: (mode: 'request' | 'sickness') => void;
    onOpenMeetingModal: () => void;
    onOpenNoticesModal: () => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ 
    onNavigate, onOpenClosureModal, onOpenLeaveModal, onOpenMeetingModal, onOpenNoticesModal
}) => {
    const { 
        currentUser: user, data, t, language, dashboardStats: stats, handleUpdateMeetingResponse, handleApproveDelivery, handleConfirmReceipt, handleReportDeliveryIssue
    } = useAppContext();
    
    const [isReportModalOpen, setReportModalOpen] = useState(false);
    const [reportingDeliveryId, setReportingDeliveryId] = useState<string | null>(null);
    const [recipientsForReport, setRecipientsForReport] = useState<User[]>([]);

    const handleOpenReportModal = (deliveryId: string) => {
        const delivery = data.deliveries.find(d => d.deliveryId === deliveryId);
        if (!delivery) return;

        const item = data.inventory.find(i => i.id === delivery.itemId);
        if (!item) return;

        const requiredPermission = item.type === ItemType.PPE 
            ? UserPermission.DELIVER_PPE 
            : UserPermission.DELIVER_EQUIPMENT;

        const recipientsMap = new Map<string, User>();
        data.users.forEach(u => {
            if (u.role === UserRole.ADMIN || u.permissions.includes(requiredPermission)) {
                recipientsMap.set(u.id, u);
            }
        });
        
        setRecipientsForReport(Array.from(recipientsMap.values()));
        setReportingDeliveryId(deliveryId);
        setReportModalOpen(true);
    };

    const handleReportSubmit = (reason: string, description: string, recipientIds: string[]) => {
        if (reportingDeliveryId) {
            handleReportDeliveryIssue(reportingDeliveryId, reason, description, recipientIds);
        }
    };

    const upcomingAbsences = useMemo(() => {
        if (user.role !== UserRole.EMPLOYEE) return [];
        const today = new Date(); today.setHours(0,0,0,0);
        const upcomingLeaves = data.leaveRequests.filter(r => r.employeeId === user.id && r.status === LeaveStatus.APPROVED && new Date(r.endDate) >= today).map(r => ({ ...r, eventType: 'leave' as const }));
        const upcomingClosures = data.scheduledClosures.filter(c => new Date(c.endDate) >= today).map(c => ({ ...c, eventType: 'closure' as const }));
        return [...upcomingLeaves, ...upcomingClosures].sort((a,b) => a.startDate.getTime() - b.startDate.getTime());
    }, [user, data.leaveRequests, data.scheduledClosures]);

    const employeeNotices = useMemo(() => {
        if (user.role !== UserRole.EMPLOYEE) return [];
        return data.notices.filter(n => n.recipientId === user.id && !n.isRead).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime());
    }, [user.id, user.role, data.notices]);

    const authorizedActions = useMemo(() => {
        return EMPLOYEE_QUICK_ACTIONS.filter(action => user.permissions.includes(action.permission));
    }, [user.permissions]);

    // FIX: The `icon` prop was typed as a generic React.ReactElement, causing a type error
    // when accessing `icon.props.className`. By specifying that `icon` is a
    // ReactElement that accepts a `className` prop, we resolve the ambiguity and
    // ensure type safety.
    const StatCard: React.FC<{ title: string, value: string | number, icon: React.ReactElement<{ className?: string }>, color: string, onClick?: () => void }> = ({ title, value, icon, color, onClick }) => (
        <Card onClick={onClick} className={`flex flex-col justify-between ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}>
             <div className="flex items-start justify-between">
                <div><p className="text-sm font-medium text-gray-500">{title}</p><p className="text-2xl font-bold text-gray-800">{value}</p></div>
                <div className={`p-3 rounded-full ${color}`}>{React.cloneElement(icon, { className: `w-6 h-6 ${icon.props.className || ''}`.trim() })}</div>
            </div>
        </Card>
    );
    
    const ActionButton: React.FC<{ action: { id: string, labelKey: string, icon: React.ReactElement, style: string }, onClick: () => void }> = ({ action, onClick }) => (
        <button onClick={onClick} className={`${action.style} p-4 rounded-lg transition text-center font-semibold flex flex-col items-center justify-center`}>
            {action.icon}<span>{t(action.labelKey)}</span>
        </button>
    );

    const renderNoticeActions = (notice: Notice) => {
        switch (notice.type) {
            case NoticeType.EMPLOYEE_DELIVERY_PENDING:
                return <div className="flex gap-2 mt-2">
                    <button onClick={() => notice.relatedData?.deliveryId && handleApproveDelivery(notice.relatedData.deliveryId)} className="bg-green-100 text-green-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-green-200">{t('confirm')}</button>
                    <button onClick={() => {
                        if (notice.relatedData?.deliveryId) {
                           handleOpenReportModal(notice.relatedData.deliveryId);
                        }
                    }} className="bg-yellow-100 text-yellow-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-yellow-200">{t('report')}</button>
                </div>;
            case NoticeType.EMPLOYEE_DOCUMENT_ASSIGNED:
                return <button onClick={() => notice.relatedData?.docId && handleConfirmReceipt(notice.relatedData.docId)} className="bg-green-100 text-green-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-green-200 mt-2">{t('documents.confirm_receipt')}</button>;
            case NoticeType.EMPLOYEE_MEETING_REQUEST:
                return <div className="flex gap-2 mt-2">
                    <button onClick={() => notice.relatedData?.meetingId && handleUpdateMeetingResponse(notice.relatedData.meetingId, MeetingStatus.CONFIRMED)} className="bg-green-100 text-green-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-green-200">{t('accept')}</button>
                    <button onClick={() => notice.relatedData?.meetingId && handleUpdateMeetingResponse(notice.relatedData.meetingId, MeetingStatus.DECLINED)} className="bg-red-100 text-red-700 text-xs font-semibold py-1 px-3 rounded-md hover:bg-red-200">{t('decline')}</button>
                </div>;
            default: return null;
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
                {user.gender === 'female' ? t('dashboard.welcome_female', { firstName: user.firstName }) : t('dashboard.welcome_male', { firstName: user.firstName })}
            </h2>
            {user.role === UserRole.ADMIN ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title={t('dashboard.stat_employees')} value={stats.totalEmployees} icon={<IconUsers className="text-green-800"/>} color="bg-green-100" onClick={() => onNavigate('personnel')} />
                        <StatCard title={t('dashboard.stat_pending_requests')} value={stats.pendingRequests} icon={<IconRequests className="text-yellow-800"/>} color="bg-yellow-100" onClick={() => onNavigate('requests')} />
                        <StatCard title={t('dashboard.stat_active_sickness')} value={stats.sicknessCertificates} icon={<IconMedical className="text-red-800"/>} color="bg-red-100" onClick={() => onNavigate('requests')} />
                        <StatCard title={t('dashboard.stat_notices')} value={stats.newNotices} icon={<IconBell className="text-blue-800"/>} color="bg-blue-100" onClick={onOpenNoticesModal} />
                    </div>
                    <Card className="mb-8"><h3 className="text-xl font-semibold mb-4">{t('dashboard.quick_actions')}</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                            {ADMIN_QUICK_ACTIONS.map(action => (
                                <ActionButton key={action.id} action={action} onClick={() => {
                                    if (action.action === 'navigate') onNavigate(action.value as Page);
                                    else if (action.value === 'meeting') onOpenMeetingModal();
                                    else if (action.value === 'closure') onOpenClosureModal();
                                }} /> ))}
                        </div>
                    </Card>
                    <InteractiveCalendar requests={data.leaveRequests} users={data.users} meetings={data.meetings} closures={data.scheduledClosures} currentUser={user} t={t} language={language} />
                </>
            ) : (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="lg:col-span-1 flex flex-col"><h3 className="text-lg font-semibold mb-3">{t('dashboard.your_notices')}</h3>
                            <div className="flex-1 space-y-3 overflow-y-auto max-h-48 pr-2">
                                {employeeNotices.length > 0 ? employeeNotices.map(notice => (
                                    <div key={notice.id} className="bg-indigo-50 p-3 rounded-lg">
                                        <p className="text-sm text-indigo-800">{t(notice.messageKey, notice.messagePayload)}</p>
                                        {renderNoticeActions(notice)}
                                    </div>
                                )) : ( <div className="text-center text-gray-500 pt-4"><IconCheck className="w-8 h-8 mx-auto text-gray-300 mb-2"/><p className="text-sm">{t('dashboard.no_notices')}</p></div> )}
                            </div>
                        </Card>
                         <Card>
                            <h3 className="text-lg font-semibold mb-3">{t('dashboard.authorized_actions')}</h3>
                            {authorizedActions.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {authorizedActions.map(action => (
                                        <button key={action.labelKey} onClick={() => action.page && onNavigate(action.page)} className="flex flex-col items-center justify-center text-center p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                                            {React.cloneElement(action.icon, { className: "w-8 h-8 text-indigo-600 mb-1" })}
                                            <span className="text-xs font-semibold text-gray-700">{t(action.labelKey)}</span>
                                        </button>
                                    ))}
                                </div>
                            ) : <p className="text-sm text-gray-500">{t('personalInfo.no_authorizations')}</p> }
                        </Card>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <Card onClick={() => onOpenLeaveModal('request')} className="cursor-pointer hover:shadow-lg transition-shadow flex flex-col items-center justify-center text-center p-6 bg-green-50 text-green-700 hover:bg-green-100">
                            <IconRequests className="w-12 h-12 mb-3" /><h3 className="text-lg font-semibold">{t('dashboard.request_leave')}</h3></Card>
                        <Card onClick={() => onOpenLeaveModal('sickness')} className="cursor-pointer hover:shadow-lg transition-shadow flex flex-col items-center justify-center text-center p-6 bg-red-50 text-red-700 hover:bg-red-100">
                            <IconMedical className="w-12 h-12 mb-3" /><h3 className="text-lg font-semibold">{t('dashboard.report_sickness')}</h3></Card>
                        <Card onClick={() => onNavigate('personalInfo')} className="cursor-pointer hover:shadow-lg transition-shadow flex flex-col items-center justify-center text-center p-6 bg-blue-50 text-blue-700 hover:bg-blue-100">
                            <IconIdCard className="w-12 h-12 mb-3" /><h3 className="text-lg font-semibold">{t('dashboard.personal_info')}</h3></Card>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className={user.permissions.includes(UserPermission.VIEW_COMPANY_CALENDAR) ? "lg:col-span-1" : "lg:col-span-3"}>
                            <Card><h3 className="text-xl font-semibold mb-4">{t('dashboard.upcoming_absences')}</h3>
                                {upcomingAbsences.length > 0 ? (
                                    <ul className="space-y-3 max-h-96 overflow-y-auto pr-2">
                                        {upcomingAbsences.map(absence => (
                                            <li key={`${absence.eventType}-${absence.id}`} className={`p-3 rounded-lg flex justify-between items-center ${absence.eventType === 'closure' ? 'bg-gray-100' : 'bg-blue-50'}`}>
                                                <div><p className="font-semibold text-gray-800">{absence.eventType === 'closure' ? absence.title : absence.type}</p><p className="text-sm text-gray-600">{t('from')} {absence.startDate.toLocaleDateString(language)} {t('to')} {absence.endDate.toLocaleDateString(language)}</p></div>
                                                {absence.eventType === 'closure' && <span className="text-xs font-bold text-gray-500 uppercase">Aziendale</span>}
                                            </li>
                                        ))}
                                    </ul>
                                ) : ( <div className="text-center text-gray-500 p-8"><IconDashboard className="w-16 h-16 mx-auto text-gray-300 mb-4"/><p>{t('dashboard.no_upcoming_absences')}</p></div> )}
                            </Card>
                        </div>
                        {user.permissions.includes(UserPermission.VIEW_COMPANY_CALENDAR) && (
                            <div className="lg:col-span-2"><InteractiveCalendar requests={data.leaveRequests} users={data.users} meetings={data.meetings} closures={data.scheduledClosures} currentUser={user} t={t} language={language}/></div>
                        )}
                    </div>
                </div>
             )}
            <ReportDeliveryModal 
                isOpen={isReportModalOpen}
                onClose={() => setReportModalOpen(false)}
                onSubmit={handleReportSubmit}
                recipients={recipientsForReport}
                t={t}
            />
        </div>
    );
};

export default DashboardPage;