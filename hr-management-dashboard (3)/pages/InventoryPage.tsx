
import React, { useState, useMemo } from 'react';
import { ItemType, UserRole, DeliveryStatus, InventoryItem, User } from '../types';
import { useAppContext } from '../context/DataContext';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';
import AddItemModal from '../components/modals/AddItemModal';
import PpeSizeReportModal from '../components/modals/PpeSizeReportModal';
import DeliveryReportModal from '../components/modals/DeliveryReportModal';
import RestockModal from '../components/modals/RestockModal';
import { IconShield, IconWrench, IconPlus, IconTrash } from '../constants';

type DeliveryItem = {
    itemId: string;
    size?: string;
    quantity: number;
}

// Flattened item type for display
type DisplayItem = InventoryItem & {
    originalId: string;
    displayName: string;
    size?: string;
};

const InventoryPage: React.FC<{ page: 'inventoryDPI' | 'inventoryAttrezzatura', onManagePpe: () => void }> = ({ page, onManagePpe }) => {
    const { data, currentUser, t, handleAddItem, handleDeliverItems, handleRestockItem } = useAppContext();
    const [isDeliveryModalOpen, setDeliveryModalOpen] = useState(false);
    const [isPpeReportModalOpen, setPpeReportModalOpen] = useState(false);
    const [isDeliveryReportModalOpen, setDeliveryReportModalOpen] = useState(false);
    const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
    const [itemToRestock, setItemToRestock] = useState<{ item: InventoryItem; size?: string; } | null>(null);
    const [deliveryCart, setDeliveryCart] = useState<DeliveryItem[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [itemFilter, setItemFilter] = useState('');
    
    const itemType = page === 'inventoryDPI' ? ItemType.PPE : ItemType.EQUIPMENT;
    const title = itemType === ItemType.PPE ? 'Inventario DPI' : 'Inventario Attrezzatura';
    const filteredInventory = data.inventory.filter(item => item.type === itemType);
    const employees = useMemo(() => data.users.filter(u => u.role === UserRole.EMPLOYEE), [data.users]);

    const uniqueItemNames = useMemo(() => Array.from(new Set(filteredInventory.map(i => i.name))), [filteredInventory]);

    const displayItems = useMemo((): DisplayItem[] => {
        const flattened: DisplayItem[] = [];
        filteredInventory.forEach(item => {
            const hasSizes = item.quantitiesBySize && Object.keys(item.quantitiesBySize).length > 0;
            if (itemType === ItemType.PPE && hasSizes) {
                Object.entries(item.quantitiesBySize!).forEach(([size, quantity]) => {
                    flattened.push({
                        ...item,
                        id: `${item.id}-${size}`,
                        originalId: item.id,
                        displayName: item.name,
                        quantity,
                        size,
                    });
                });
            } else {
                flattened.push({
                    ...item,
                    id: item.id,
                    originalId: item.id,
                    displayName: item.name,
                    size: undefined,
                });
            }
        });
        return flattened;
    }, [filteredInventory, itemType]);

    const filteredDisplayItems = useMemo(() => {
        if (!itemFilter) {
            return displayItems;
        }
        return displayItems.filter(item => item.displayName === itemFilter);
    }, [displayItems, itemFilter]);

    const handleDeliver = () => {
        if (selectedUsers.length > 0 && deliveryCart.length > 0) {
            const newDeliveries = selectedUsers.flatMap(employeeId => 
                deliveryCart.map(cartItem => ({ 
                    ...cartItem, 
                    employeeId, 
                    status: DeliveryStatus.PENDING 
                }))
            );
            handleDeliverItems(newDeliveries);
            setDeliveryModalOpen(false); 
            setDeliveryCart([]); 
            setSelectedUsers([]);
        } else {
            alert('Per favore, seleziona almeno un dipendente e un articolo.');
        }
    };
    
    const DeliveryModalContent = () => {
        const [selectedItemName, setSelectedItemName] = useState('');
        const [selectedSize, setSelectedSize] = useState('');
        const [quantity, setQuantity] = useState(1);
    
        const toggleSelectAllUsers = () => setSelectedUsers(selectedUsers.length === employees.length ? [] : employees.map(e => e.id));
    
        const availableSizes = useMemo(() => {
            if (!selectedItemName || itemType !== ItemType.PPE) return [];
            const sizes = new Set<string>();
            displayItems.forEach(item => {
                if (item.name === selectedItemName && item.size) {
                    sizes.add(item.size);
                }
            });
            return Array.from(sizes);
        }, [selectedItemName, displayItems]);
    
        const itemHasSizes = availableSizes.length > 0;
    
        const availableStock = useMemo(() => {
            if (!selectedItemName) return 0;
            const itemVariation = displayItems.find(i => 
                i.name === selectedItemName && 
                (itemHasSizes ? i.size === selectedSize : !i.size)
            );
            return itemVariation ? itemVariation.quantity : 0;
        }, [selectedItemName, selectedSize, itemHasSizes, displayItems]);
    
        const handleAddToCart = () => {
            const itemVariation = displayItems.find(i => 
                i.name === selectedItemName && 
                (itemHasSizes ? i.size === selectedSize : !i.size)
            );
            
            if (!itemVariation) {
                alert('Variazione articolo non trovata.'); return;
            }
            if (quantity > availableStock) {
                alert('La quantità supera la giacenza disponibile.'); return;
            }
    
            const existingCartItemIndex = deliveryCart.findIndex(cartItem => 
                cartItem.itemId === itemVariation.originalId && 
                cartItem.size === itemVariation.size
            );
    
            if (existingCartItemIndex > -1) {
                const updatedCart = [...deliveryCart];
                updatedCart[existingCartItemIndex].quantity += quantity;
                setDeliveryCart(updatedCart);
            } else {
                setDeliveryCart(prev => [...prev, {
                    itemId: itemVariation.originalId,
                    size: itemVariation.size,
                    quantity: quantity,
                }]);
            }
    
            // Reset form
            setSelectedItemName('');
            setSelectedSize('');
            setQuantity(1);
        };
    
        const handleRemoveFromCart = (index: number) => {
            setDeliveryCart(prev => prev.filter((_, i) => i !== index));
        };
    
        const isAddButtonDisabled = !selectedItemName || (itemHasSizes && !selectedSize) || quantity <= 0 || quantity > availableStock;
        
        const gridLayout = itemType === ItemType.PPE 
            ? "sm:grid-cols-[2fr,1fr,1fr,auto]" 
            : "sm:grid-cols-[2fr,1fr,auto]";

        return (
            <div className="space-y-4">
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label className="block text-sm font-medium text-gray-700">{t('employees')}</label>
                        <button onClick={toggleSelectAllUsers} className="text-xs text-indigo-600 hover:underline">{selectedUsers.length === employees.length ? t('deselectAll') : t('selectAll')}</button>
                    </div>
                    <div className="mt-1 space-y-2 max-h-40 overflow-y-auto border p-2 rounded-md">
                        {employees.map(user => (
                            <div key={user.id} className="flex items-center">
                                <input id={`del-user-${user.id}`} type="checkbox" checked={selectedUsers.includes(user.id)} onChange={() => setSelectedUsers(prev => prev.includes(user.id) ? prev.filter(id => id !== user.id) : [...prev, user.id])} className="h-4 w-4 text-indigo-600 border-gray-300 rounded"/>
                                <label htmlFor={`del-user-${user.id}`} className="ml-2 block text-sm text-gray-900">{`${user.firstName} ${user.lastName}`}</label>
                            </div>
                        ))}
                    </div>
                </div>
    
                <div className="p-3 border rounded-md bg-gray-50/50 space-y-2">
                    <div className={`grid grid-cols-1 ${gridLayout} gap-2 items-end`}>
                        <div>
                            <label htmlFor="del-article" className="block text-xs font-medium text-gray-600">{t('deliveryModal.article')}</label>
                            <select id="del-article" value={selectedItemName} onChange={e => { setSelectedItemName(e.target.value); setSelectedSize(''); setQuantity(1); }} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                <option value="">{t('deliveryModal.select_article_placeholder')}</option>
                                {uniqueItemNames.map(name => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </div>

                        {itemType === ItemType.PPE && (
                            <div>
                                <label htmlFor="del-size" className="block text-xs font-medium text-gray-600">{t('deliveryModal.size')}</label>
                                <select id="del-size" value={selectedSize} onChange={e => { setSelectedSize(e.target.value); setQuantity(1); }} disabled={!itemHasSizes} className="w-full p-2 border border-gray-300 rounded-md bg-white disabled:bg-gray-100">
                                    <option value="">{t('deliveryModal.select_size_placeholder')}</option>
                                    {availableSizes.map(size => <option key={size} value={size}>{size}</option>)}
                                </select>
                            </div>
                        )}

                        <div>
                            <label htmlFor="del-qty" className="block text-xs font-medium text-gray-600">{t('deliveryModal.quantity')}</label>
                            <div className="flex items-center">
                                <input type="number" id="del-qty" value={quantity} onChange={e => setQuantity(parseInt(e.target.value, 10) || 1)} min="1" max={availableStock} disabled={!selectedItemName || (itemHasSizes && !selectedSize)} className="w-full p-2 border border-gray-300 rounded-md disabled:bg-gray-100" />
                            </div>
                        </div>
                        <button type="button" onClick={handleAddToCart} disabled={isAddButtonDisabled} className="bg-indigo-600 text-white p-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed">
                            {t('deliveryModal.add_to_delivery')}
                        </button>
                    </div>
                    {selectedItemName && (
                        <p className="text-right text-xs text-gray-500 pr-12">{t('deliveryModal.available_stock')}: {availableStock}</p>
                    )}
                </div>
    
                <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2">{t('deliveryModal.delivery_summary')}</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {deliveryCart.length > 0 ? (
                            deliveryCart.map((cartItem, index) => {
                                const itemInfo = displayItems.find(i => i.originalId === cartItem.itemId && i.size === cartItem.size);
                                if (!itemInfo) return null;
                                return (
                                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                        <div>
                                            <span className="text-sm text-gray-700 font-medium">{itemInfo.displayName}</span>
                                            {itemInfo.size && <span className="text-xs text-gray-500 ml-2">({t('size')}: {itemInfo.size})</span>}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-800 text-sm">x {cartItem.quantity}</span>
                                            <button onClick={() => handleRemoveFromCart(index)} className="text-red-500 hover:text-red-700"><IconTrash className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <p className="text-sm text-gray-500 text-center py-4">{t('deliveryModal.no_items_in_cart')}</p>
                        )}
                    </div>
                </div>
    
                <div className="flex justify-end pt-4">
                    <button onClick={handleDeliver} className="bg-indigo-600 text-white px-4 py-2.5 rounded-md hover:bg-indigo-700 w-full sm:w-auto disabled:bg-indigo-300 disabled:cursor-not-allowed" disabled={selectedUsers.length === 0 || deliveryCart.length === 0}>{t('confirm')}</button>
                </div>
            </div>
        );
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                    <button onClick={() => setDeliveryModalOpen(true)} className="relative bg-green-600 text-white p-2 rounded-full hover:bg-green-700 shadow-md transition-transform transform hover:scale-110" title={t('inventory.record_delivery')} aria-label={t('inventory.record_delivery')}>
                        {itemType === ItemType.PPE ? <IconShield className="w-6 h-6" /> : <IconWrench className="w-6 h-6" />}
                        <span className="absolute -bottom-1 -right-1 block bg-white rounded-full p-0.5 shadow-md"><IconPlus className="w-4 h-4 text-green-600" /></span>
                    </button>
                </div>
                <div className="mb-4 flex flex-col sm:flex-row flex-wrap gap-2">
                    {currentUser.role === UserRole.ADMIN &&
                        <button onClick={() => setAddItemModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('inventory.add_item')}</button>
                    }
                    {itemType === ItemType.PPE && <button onClick={() => setPpeReportModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">{t('inventory.ppe_size_report')}</button>}
                    {currentUser.role === UserRole.ADMIN && <button onClick={() => setDeliveryReportModalOpen(true)} className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700">{t('inventory.delivery_report')}</button>}
                </div>
                 <div className="mb-4">
                    <label htmlFor="item-name-filter" className="block text-sm font-medium text-gray-700">{t('inventory.item_name')}</label>
                    <select
                        id="item-name-filter"
                        value={itemFilter}
                        onChange={e => setItemFilter(e.target.value)}
                        className="mt-1 block w-full sm:w-1/2 md:w-1/3 p-2 border border-gray-300 rounded-md bg-white"
                    >
                        <option value="">{t('inventory.filter_all_items')}</option>
                        {uniqueItemNames.map(name => <option key={name} value={name}>{name}</option>)}
                    </select>
                </div>
                <div className="overflow-x-auto hidden md:block">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3">{t('inventory.item_name')}</th>
                                {itemType === ItemType.PPE && <th className="p-3">{t('inventory.description_size_header')}</th>}
                                <th className="p-3">{t('supplier')}</th>
                                <th className="p-3">{t('quantity')}</th>
                                <th className="p-3">{t('inventory.stock_status')}</th>
                                <th className="p-3">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDisplayItems.map(item => {
                                const originalItem = filteredInventory.find(i => i.id === item.originalId)!;
                                return (
                                <tr key={item.id} className="border-b">
                                    <td className="p-3 font-medium">{item.displayName}</td>
                                    {itemType === ItemType.PPE && (
                                        <td className="p-3 text-sm text-gray-600">
                                            {item.size ? `${t('size')}: ${item.size}` : ''}
                                            {item.additionalDescription && (
                                               <span className="block">{item.additionalDescription}</span>
                                            )}
                                        </td>
                                    )}
                                    <td className="p-3">{item.supplier}</td>
                                    <td className="p-3">{item.isStockable ? item.quantity : '-'}</td>
                                    <td className="p-3">{item.isStockable ? (item.quantity <= item.lowStockThreshold ? <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">{t('inventory.low_stock')}</span> : <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">{t('inventory.available')}</span>) : <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">{t('inventory.not_applicable')}</span>}</td>
                                    <td className="p-3">
                                        {item.isStockable && currentUser.role === UserRole.ADMIN && (
                                            <button onClick={() => setItemToRestock({ item: originalItem, size: item.size })} className="bg-blue-100 text-blue-700 text-sm font-semibold py-1 px-3 rounded-md hover:bg-blue-200">
                                                {t('inventory.restock')}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
                <div className="md:hidden space-y-3">
                    {filteredDisplayItems.map(item => {
                        const originalItem = filteredInventory.find(i => i.id === item.originalId)!;
                        return (
                        <div key={item.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
                            <p className="font-bold text-gray-800">{item.displayName}</p>
                            <p className="text-sm text-gray-500">{item.supplier}</p>
                            {itemType === ItemType.PPE && (item.size || item.additionalDescription) && (
                                <p className="text-sm text-gray-600 mt-1">
                                    {item.size && `${t('size')}: ${item.size}`}
                                    {item.size && item.additionalDescription && ' - '}
                                    {item.additionalDescription}
                                </p>
                            )}
                            <div className="mt-2 pt-2 border-t flex justify-between items-center">
                                <span className="text-sm"><strong>{t('quantity')}:</strong> {item.isStockable ? item.quantity : '-'}</span>
                                {item.isStockable ? (item.quantity <= item.lowStockThreshold ? <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">{t('inventory.low_stock')}</span> : <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">{t('inventory.available')}</span>) : <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">{t('inventory.not_applicable')}</span>}
                            </div>
                            {item.isStockable && currentUser.role === UserRole.ADMIN && (
                                <div className="mt-2 pt-2 border-t">
                                    <button onClick={() => setItemToRestock({ item: originalItem, size: item.size })} className="w-full bg-blue-100 text-blue-700 text-sm font-semibold py-2 px-3 rounded-md hover:bg-blue-200">
                                        {t('inventory.restock')}
                                    </button>
                                </div>
                            )}
                        </div>
                    )})}
                </div>
                {filteredDisplayItems.length === 0 && (
                     <div className="text-center py-10 text-gray-500">
                        <p>Nessun articolo trovato per i filtri applicati.</p>
                    </div>
                )}
            </Card>
            <Modal isOpen={isDeliveryModalOpen} onClose={() => setDeliveryModalOpen(false)} title={`${t('inventory.record_delivery')} ${itemType}`}>
                 <DeliveryModalContent />
            </Modal>
            {itemType === ItemType.PPE && <PpeSizeReportModal isOpen={isPpeReportModalOpen} onClose={() => setPpeReportModalOpen(false)} users={data.users} inventory={data.inventory} />}
            <DeliveryReportModal isOpen={isDeliveryReportModalOpen} onClose={() => setDeliveryReportModalOpen(false)} deliveries={data.deliveries} inventory={data.inventory} users={data.users} itemType={itemType} />
            <AddItemModal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} onAddItem={handleAddItem} itemType={itemType} managedPpe={data.managedPpe} onManagePpe={onManagePpe} isAdmin={currentUser.role === UserRole.ADMIN} t={t} />
            <RestockModal 
                isOpen={!!itemToRestock}
                onClose={() => setItemToRestock(null)}
                item={itemToRestock?.item || null}
                preselectedSize={itemToRestock?.size}
                onRestock={handleRestockItem}
                t={t}
            />
        </>
    );
};

export default InventoryPage;
