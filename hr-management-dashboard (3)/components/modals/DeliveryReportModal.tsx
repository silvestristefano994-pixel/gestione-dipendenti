import React, { useState, useMemo } from 'react';
import { DeliveredItem, InventoryItem, User, ItemType, UserRole } from '../../types';
import Modal from '../common/Modal';

// Declare jsPDF on window for CDN usage
declare global {
    interface Window {
        jspdf: any;
    }
}

interface DeliveryReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    deliveries: DeliveredItem[];
    inventory: InventoryItem[];
    users: User[];
    itemType: ItemType;
}

const DeliveryReportModal: React.FC<DeliveryReportModalProps> = ({ isOpen, onClose, deliveries, inventory, users, itemType }) => {
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');

    const reportData = useMemo(() => {
        return deliveries
            .map(d => ({ delivery: d, item: inventory.find(i => i.id === d.itemId), user: users.find(u => u.id === d.employeeId) }))
            .filter(d => d.item?.type === itemType && d.user)
            .filter(d => selectedEmployeeId === 'all' || d.delivery.employeeId === selectedEmployeeId)
            .sort((a, b) => b.delivery.date.getTime() - a.delivery.date.getTime());
    }, [deliveries, inventory, users, itemType, selectedEmployeeId]);

    const handleExportPdf = () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF() as any;

        const employee = users.find(u => u.id === selectedEmployeeId);
        const employeeName = selectedEmployeeId === 'all' ? 'Tutti i Dipendenti' : (employee ? `${employee.firstName} ${employee.lastName}` : '');

        doc.setFontSize(18);
        doc.text(`Report Consegne: ${itemType}`, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Filtro Dipendente: ${employeeName}`, 14, 30);

        const tableColumn = ['Data', 'Dipendente', 'Articolo', 'Quantità', 'Stato Consegna'];
        const tableRows = reportData.map(({ delivery, item, user }) => [
            delivery.date.toLocaleString('it-IT', {dateStyle: 'short', timeStyle: 'short'}),
            user ? `${user.firstName} ${user.lastName}` : 'N/A',
            item?.name || 'N/A',
            delivery.quantity.toString(),
            delivery.status
        ]);

        doc.autoTable({
            head: [tableColumn], body: tableRows, startY: 35, theme: 'striped',
            headStyles: { fillColor: [79, 70, 229] }, // indigo-600
            styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.5 },
        });

        doc.save(`report_consegne_${itemType}_${new Date().toISOString().slice(0,10)}.pdf`);
    };

    const handleSendEmail = () => {
        const employee = users.find(u => u.id === selectedEmployeeId);
        const employeeName = selectedEmployeeId === 'all' ? 'Tutti' : (employee ? `${employee.firstName} ${employee.lastName}` : '');
        let body = `Report Consegne - ${itemType}\nFiltro Dipendente: ${employeeName}\n\n`;
        body += 'Data\t\tDipendente\tArticolo\tQuantità\tStato\n';
        body += '------------------------------------------------------------------\n';
        reportData.forEach(({ delivery, item, user }) => {
            body += `${delivery.date.toLocaleDateString('it-IT')}\t${user ? `${user.firstName} ${user.lastName}` : ''}\t\t${item?.name}\t${delivery.quantity}\t\t${delivery.status}\n`;
        });

        const subject = `Report Consegne ${itemType}`;
        const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoLink;
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Report Cronologico Consegne">
            <div className="mb-4">
                <label htmlFor="employee-filter" className="block text-sm font-medium text-gray-700">Filtra per Dipendente</label>
                <select id="employee-filter" value={selectedEmployeeId} onChange={e => setSelectedEmployeeId(e.target.value)}
                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white">
                    <option value="all">Tutti i Dipendenti</option>
                    {users.filter(u => u.role === UserRole.EMPLOYEE).map(user => (
                        <option key={user.id} value={user.id}>{`${user.firstName} ${user.lastName}`}</option>
                    ))}
                </select>
            </div>
            <div className="max-h-[55vh] overflow-y-auto">
                {reportData.length > 0 ? (
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="p-3">Data</th><th className="p-3">Dipendente</th><th className="p-3">Articolo</th>
                                <th className="p-3">Quantità</th><th className="p-3">Stato</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map(({ delivery, item, user }) => (
                                <tr key={delivery.deliveryId} className="border-b">
                                    <td className="p-3">{delivery.date.toLocaleString('it-IT', {dateStyle: 'short', timeStyle: 'short'})}</td>
                                    <td className="p-3">{user ? `${user.firstName} ${user.lastName}` : ''}</td>
                                    <td className="p-3 font-medium">{item?.name}</td>
                                    <td className="p-3">{delivery.quantity}</td>
                                    <td className="p-3">{delivery.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="text-gray-500 text-center py-8">Nessuna consegna trovata per i filtri selezionati.</p>
                )}
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 mt-4 border-t">
                <button onClick={handleExportPdf} className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium">Esporta PDF</button>
                <button onClick={handleSendEmail} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium">Invia Report via Email</button>
            </div>
        </Modal>
    );
};

export default DeliveryReportModal;
