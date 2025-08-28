import React, { useMemo, useState } from 'react';
import { ItemType, DeliveryStatus } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';
import MySizesModal from '../components/modals/MySizesModal';

const MyItemsPage: React.FC<{ page: 'myDPI' | 'myAttrezzatura' }> = ({ page }) => {
    const { currentUser, data, t, handleApproveDelivery, handleSaveMySizes } = useAppContext();
    const itemType = page === 'myDPI' ? ItemType.PPE : ItemType.EQUIPMENT;
    const [isMySizesModalOpen, setMySizesModalOpen] = useState(false);

    const userDeliveries = useMemo(() => {
        return data.deliveries
            .filter(d => d.employeeId === currentUser.id)
            .map(d => ({ delivery: d, item: data.inventory.find(i => i.id === d.itemId) }))
            .filter(d => d.item?.type === itemType)
            .sort((a, b) => b.delivery.date.getTime() - a.delivery.date.getTime());
    }, [data.deliveries, data.inventory, currentUser.id, itemType]);
    
    const getStatusClass = (status: DeliveryStatus) => {
        switch (status) {
            case DeliveryStatus.APPROVED: return 'bg-green-100 text-green-800';
            case DeliveryStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
        }
    };

    return (
        <>
            <Card>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
                    <h2 className="text-2xl font-bold text-gray-800">{itemType === ItemType.PPE ? t('sidebar.myPPE') : t('sidebar.myEquipment')}</h2>
                    {itemType === ItemType.PPE && (
                        <button onClick={() => setMySizesModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium w-full sm:w-auto">
                            {t('mySizes.manage_button')}
                        </button>
                    )}
                </div>
                <div className="overflow-x-auto hidden md:block">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50"><tr><th className="p-3">Articolo</th><th className="p-3">Data Consegna</th><th className="p-3">Quantità</th><th className="p-3">Stato</th><th className="p-3">Azione</th></tr></thead>
                        <tbody>
                            {userDeliveries.map(({ delivery, item }) => (
                                <tr key={delivery.deliveryId} className="border-b">
                                    <td className="p-3 font-medium">{item?.name || 'N/A'}</td><td className="p-3">{delivery.date.toLocaleDateString('it-IT')}</td>
                                    <td className="p-3">{delivery.quantity}</td>
                                    <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(delivery.status)}`}>{delivery.status}</span></td>
                                    <td className="p-3">{delivery.status === DeliveryStatus.PENDING && (<button onClick={() => handleApproveDelivery(delivery.deliveryId)} className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium">{t('approve')}</button>)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="md:hidden space-y-3">
                    {userDeliveries.map(({ delivery, item }) => (
                        <div key={delivery.deliveryId} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                            <p className="font-bold text-gray-800">{item?.name || 'N/A'}</p><p className="text-sm text-gray-500">{t('date')}: {delivery.date.toLocaleDateString('it-IT')}</p>
                            <div className="mt-2 pt-2 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <div className="flex items-center gap-4"><span className="text-sm"><strong>{t('quantity')}:</strong> {delivery.quantity}</span><span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(delivery.status)}`}>{delivery.status}</span></div>
                                {delivery.status === DeliveryStatus.PENDING && (<button onClick={() => handleApproveDelivery(delivery.deliveryId)} className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium w-full sm:w-auto mt-2 sm:mt-0">{t('approve')}</button>)}
                            </div>
                        </div>
                    ))}
                </div>
                {userDeliveries.length === 0 && (<p className="text-center text-gray-500 py-8">{t('myItems.no_items_found')}</p>)}
            </Card>
            <MySizesModal
                isOpen={isMySizesModalOpen}
                onClose={() => setMySizesModalOpen(false)}
                user={currentUser}
                inventory={data.inventory}
                onSave={handleSaveMySizes}
                t={t}
            />
        </>
    );
};

export default MyItemsPage;