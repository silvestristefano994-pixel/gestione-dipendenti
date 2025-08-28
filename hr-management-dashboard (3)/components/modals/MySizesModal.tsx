import React, { useState, useMemo, useEffect } from 'react';
import { User, InventoryItem, ItemType } from '../../types';
import Modal from '../common/Modal';
import { IconTrash, IconPlus } from '../../constants';

interface MySizesModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    inventory: InventoryItem[];
    onSave: (newSizes: { [key: string]: string }) => void;
    t: (key: string) => string;
}

type SizeEntry = {
    id: number;
    itemName: string;
    size: string;
};

const MySizesModal: React.FC<MySizesModalProps> = ({ isOpen, onClose, user, inventory, onSave, t }) => {
    // State for the list of saved sizes
    const [mySizeList, setMySizeList] = useState<SizeEntry[]>([]);
    
    // State for the new item entry form at the top
    const [newItemName, setNewItemName] = useState('');
    const [newItemSize, setNewItemSize] = useState('');

    // Load user's saved sizes when modal opens
    useEffect(() => {
        if (isOpen) {
            const initialList = Object.entries(user.sizes || {}).map(([itemName, size], index) => ({
                id: index,
                itemName,
                size
            }));
            setMySizeList(initialList);
            setNewItemName('');
            setNewItemSize('');
        }
    }, [isOpen, user.sizes]);

    // Memoize the list of all available PPEs with their sizes
    const sizedPpeItems = useMemo(() => {
        const ppeMap = new Map<string, string[]>();
        inventory
            .filter(item => item.type === ItemType.PPE && item.quantitiesBySize)
            .forEach(item => {
                const availableSizes = Object.keys(item.quantitiesBySize!);
                if (availableSizes.length > 0) {
                    ppeMap.set(item.name, availableSizes);
                }
            });
        return Array.from(ppeMap.entries()).map(([name, availableSizes]) => ({ name, availableSizes }));
    }, [inventory]);

    // Options for the "new item" PPE dropdown (only show items not already in the user's list)
    const availablePpeOptions = useMemo(() => {
        const selectedPpeNames = mySizeList.map(item => item.itemName);
        return sizedPpeItems.filter(ppe => !selectedPpeNames.includes(ppe.name));
    }, [mySizeList, sizedPpeItems]);

    // Options for the "new item" size dropdown (based on the selected PPE)
    const availableSizesForNewItem = useMemo(() => {
        if (!newItemName) return [];
        return sizedPpeItems.find(item => item.name === newItemName)?.availableSizes || [];
    }, [newItemName, sizedPpeItems]);

    // Reset size dropdown when PPE selection changes
    useEffect(() => {
        setNewItemSize('');
    }, [newItemName]);

    // Handle adding the new item to the list
    const handleAddItem = () => {
        if (newItemName && newItemSize) {
            setMySizeList(prev => [...prev, { id: Date.now(), itemName: newItemName, size: newItemSize }]);
            setNewItemName('');
            setNewItemSize('');
        }
    };
    
    // Handle removing an item from the list
    const handleRemoveItem = (id: number) => {
        setMySizeList(prev => prev.filter(item => item.id !== id));
    };

    // Handle form submission
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newSizesObject = mySizeList.reduce((acc, item) => {
            if (item.itemName && item.size) {
                acc[item.itemName] = item.size;
            }
            return acc;
        }, {} as Record<string, string>);
        onSave(newSizesObject);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('modal.my_sizes_title')}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <p className="text-sm text-gray-600">{t('mySizes.description')}</p>
                
                {/* New Item Entry Section */}
                <div className="p-3 border rounded-md bg-gray-50/50">
                    <div className="grid grid-cols-1 sm:grid-cols-[2fr,1fr,auto] gap-2 items-center">
                        <div>
                            <label htmlFor="new-ppe-name" className="sr-only">{t('mySizes.item_header')}</label>
                            <select id="new-ppe-name" value={newItemName} onChange={e => setNewItemName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                <option value="">{t('mySizes.select_ppe')}</option>
                                {availablePpeOptions.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
                            </select>
                        </div>
                        <div>
                             <label htmlFor="new-ppe-size" className="sr-only">{t('mySizes.size_header')}</label>
                            <select id="new-ppe-size" value={newItemSize} onChange={e => setNewItemSize(e.target.value)} disabled={!newItemName} className="w-full p-2 border border-gray-300 rounded-md bg-white disabled:bg-gray-100">
                                <option value="">{t('mySizes.select_size')}</option>
                                {availableSizesForNewItem.map(size => <option key={size} value={size}>{size}</option>)}
                            </select>
                        </div>
                        <button type="button" onClick={handleAddItem} disabled={!newItemName || !newItemSize} className="bg-indigo-600 text-white p-2 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed flex items-center justify-center">
                            <IconPlus className="w-5 h-5"/>
                            <span className="hidden sm:inline ml-1">{t('mySizes.add_item')}</span>
                        </button>
                    </div>
                </div>

                {/* Display List Section */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-gray-700">{t('mySizes.your_list_header')}</h3>
                    <div className="max-h-60 overflow-y-auto space-y-2 border rounded-lg p-2">
                        {mySizeList.length > 0 ? mySizeList.map((entry) => (
                             <div key={entry.id} className="grid grid-cols-[1fr,1fr,auto] gap-4 items-center bg-gray-50 p-3 rounded-md">
                                <span className="font-medium text-gray-800">{entry.itemName}</span>
                                <span className="text-gray-700">{t('size')}: <span className="font-semibold">{entry.size}</span></span>
                                <button type="button" onClick={() => handleRemoveItem(entry.id)} className="text-red-500 hover:text-red-700 p-2 justify-self-end">
                                    <IconTrash className="w-5 h-5" />
                                </button>
                            </div>
                        )) : (
                            <p className="text-center text-gray-500 py-4">{t('mySizes.no_sizes_saved')}</p>
                        )}
                    </div>
                </div>

                {availablePpeOptions.length === 0 && mySizeList.length > 0 && (
                     <p className="text-sm text-center text-gray-500 bg-gray-50 p-3 rounded-md">{t('mySizes.all_ppe_added')}</p>
                )}
                
                <div className="flex justify-end pt-4 space-x-2 border-t">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('save')}</button>
                </div>
            </form>
        </Modal>
    );
};

export default MySizesModal;