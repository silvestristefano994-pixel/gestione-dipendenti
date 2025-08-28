import React, { useMemo } from 'react';
import { UserRole, LeaveStatus } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';

interface RequestsPageProps {
    onOpenLeaveModal: (mode: 'request' | 'sickness') => void;
}

const RequestsPage: React.FC<RequestsPageProps> = ({ onOpenLeaveModal }) => {
    const { data, currentUser, t, handleUpdateLeaveStatus } = useAppContext();
    const { users, leaveRequests: requests } = data;

    const getStatusClass = (status: LeaveStatus) => {
        switch (status) {
            case LeaveStatus.APPROVED: return 'bg-green-100 text-green-800';
            case LeaveStatus.REJECTED: return 'bg-red-100 text-red-800';
            case LeaveStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
        }
    };
    
    const getUserName = (userId: string) => {
        const user = users.find(u => u.id === userId);
        return user ? `${user.firstName} ${user.lastName}` : 'Sconosciuto';
    }

    const userRequests = useMemo(() => {
        if (currentUser.role === UserRole.ADMIN) {
            return requests.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
        }
        return requests.filter(r => r.employeeId === currentUser.id).sort((a,b) => b.startDate.getTime() - a.startDate.getTime());
    }, [requests, currentUser]);

    return (
        <Card>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
                 <h2 className="text-2xl font-bold text-gray-800">{currentUser.role === UserRole.ADMIN ? t('requests.title_admin') : t('requests.title_employee')}</h2>
                 {currentUser.role === UserRole.EMPLOYEE && (
                    <button onClick={() => onOpenLeaveModal('request')} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 w-full sm:w-auto">
                        {t('requests.new_request')}
                    </button>
                 )}
            </div>
            <div className="overflow-x-auto hidden md:block">
                <table className="w-full text-left">
                     <thead className="bg-gray-50"><tr>{currentUser.role === UserRole.ADMIN && <th className="p-3">{t('employee')}</th>}<th className="p-3">{t('type')}</th><th className="p-3">{t('from')}</th><th className="p-3">{t('to')}</th><th className="p-3">{t('status')}</th>{currentUser.role === UserRole.ADMIN && <th className="p-3">{t('actions')}</th>}</tr></thead>
                     <tbody>
                        {userRequests.map(req => (
                            <tr key={req.id} className="border-b">
                                {currentUser.role === UserRole.ADMIN && <td className="p-3 font-medium">{getUserName(req.employeeId)}</td>}
                                <td className="p-3">{req.type}</td><td className="p-3">{req.startDate.toLocaleDateString('it-IT')}</td><td className="p-3">{req.endDate.toLocaleDateString('it-IT')}</td>
                                <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(req.status)}`}>{req.status}</span></td>
                                {currentUser.role === UserRole.ADMIN && (<td className="p-3 space-x-2">{req.status === LeaveStatus.PENDING && (<><button onClick={() => handleUpdateLeaveStatus(req.id, LeaveStatus.APPROVED)} className="bg-green-100 text-green-700 px-3 py-1 rounded-md text-sm font-semibold hover:bg-green-200">{t('requests.approve_button')}</button><button onClick={() => handleUpdateLeaveStatus(req.id, LeaveStatus.REJECTED)} className="bg-red-100 text-red-700 px-3 py-1 rounded-md text-sm font-semibold hover:bg-red-200">{t('requests.reject_button')}</button></>)}</td>)}
                            </tr>
                        ))}
                     </tbody>
                </table>
            </div>
            <div className="md:hidden space-y-3">
                {userRequests.map(req => (
                    <div key={req.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                        {currentUser.role === UserRole.ADMIN && <p className="font-bold text-gray-800 mb-1">{getUserName(req.employeeId)}</p>}
                        <p className="text-sm text-gray-600">{t('type')}: <strong>{req.type}</strong></p>
                        <p className="text-sm text-gray-600">{t('from')} {req.startDate.toLocaleDateString('it-IT')} {t('to')} {req.endDate.toLocaleDateString('it-IT')}</p>
                        <div className="mt-2 pt-2 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(req.status)}`}>{req.status}</span>
                             {currentUser.role === UserRole.ADMIN && req.status === LeaveStatus.PENDING && (<div className="flex gap-2 self-end mt-2 sm:mt-0"><button onClick={() => handleUpdateLeaveStatus(req.id, LeaveStatus.APPROVED)} className="bg-green-100 text-green-700 px-3 py-1 rounded-md text-sm font-semibold hover:bg-green-200">{t('requests.approve_button')}</button><button onClick={() => handleUpdateLeaveStatus(req.id, LeaveStatus.REJECTED)} className="bg-red-100 text-red-700 px-3 py-1 rounded-md text-sm font-semibold hover:bg-red-200">{t('requests.reject_button')}</button></div>)}
                        </div>
                    </div>
                ))}
            </div>
            {userRequests.length === 0 && (<p className="text-center text-gray-500 py-8">{t('requests.no_requests_found')}</p>)}
        </Card>
    );
};

export default RequestsPage;
