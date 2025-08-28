import React from 'react';
import { User, LeaveRequest, LeaveType, LeaveStatus } from '../../types';
import Modal from '../common/Modal';

interface EmployeeHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    leaveRequests: LeaveRequest[];
}

const EmployeeHistoryModal: React.FC<EmployeeHistoryModalProps> = ({ isOpen, onClose, user, leaveRequests }) => {
    if (!isOpen || !user) return null;

    const userLeaveHistory = leaveRequests.filter(req => req.employeeId === user.id && (req.type === LeaveType.HOLIDAY || req.type === LeaveType.PERMIT))
        .sort((a,b) => b.startDate.getTime() - a.startDate.getTime());

    const userSicknessHistory = leaveRequests.filter(req => req.employeeId === user.id && req.type === LeaveType.SICKNESS)
        .sort((a,b) => b.startDate.getTime() - a.startDate.getTime());

    const getStatusClass = (status: LeaveStatus) => {
        switch (status) {
            case LeaveStatus.APPROVED: return 'bg-green-100 text-green-800';
            case LeaveStatus.REJECTED: return 'bg-red-100 text-red-800';
            case LeaveStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
        }
    };

    const HistoryTable: React.FC<{ requests: LeaveRequest[], title: string }> = ({ requests, title }) => (
        <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-2">{title}</h4>
            {requests.length > 0 ? (
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-sm">
                            <tr>
                                <th className="p-2">Tipo</th><th className="p-2">Dal</th>
                                <th className="p-2">Al</th><th className="p-2">Stato</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {requests.map(req => (
                                <tr key={req.id} className="border-t">
                                    <td className="p-2">{req.type}</td>
                                    <td className="p-2">{req.startDate.toLocaleDateString('it-IT')}</td>
                                    <td className="p-2">{req.endDate.toLocaleDateString('it-IT')}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(req.status)}`}>{req.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : ( <p className="text-gray-500 text-sm p-4 bg-gray-50 rounded-md">Nessuna richiesta trovata.</p> )}
        </div>
    );

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Storico Assenze: ${user.firstName} ${user.lastName}`}>
            <div className="space-y-6">
                <HistoryTable requests={userLeaveHistory} title="Ferie e Permessi" />
                <HistoryTable requests={userSicknessHistory} title="Certificati Malattia" />
            </div>
        </Modal>
    );
};

export default EmployeeHistoryModal;
