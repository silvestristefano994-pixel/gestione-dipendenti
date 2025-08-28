import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../../types';
import Modal from '../common/Modal';

interface RestockModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: InventoryItem | null;
    onRestock: (itemId: string, quantityToAdd: number, size?: string) => void;
    t: (key: string) => string;
    preselectedSize?: string;
}

const RestockModal: React.FC<RestockModalProps> = ({ isOpen, onClose, item, onRestock, t, preselectedSize }) => {
    const [quantity, setQuantity] = useState(1);
    const [selectedSize, setSelectedSize] = useState<string>('');
    const availableSizes = item?.quantitiesBySize ? Object.keys(item.quantitiesBySize) : [];

    useEffect(() => {
        if (isOpen) {
            setQuantity(1);
            const initialSize = preselectedSize || (availableSizes.length > 0 ? availableSizes[0] : '');
            setSelectedSize(initialSize);
        }
    }, [isOpen, item, preselectedSize]);

    if (!isOpen || !item) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onRestock(item.id, quantity, item.quantitiesBySize ? selectedSize : undefined);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`${t('inventory.restock')}: ${item.name} ${preselectedSize ? `(${t('size')} ${preselectedSize})` : ''}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {item.quantitiesBySize ? (
                    <div>
                        <p className="text-sm text-gray-600 mb-2">Giacenza Attuale:</p>
                        <ul className="text-sm list-disc list-inside">
                            {Object.entries(item.quantitiesBySize).map(([size, qty]) => <li key={size}>{size}: {qty}</li>)}
                        </ul>
                    </div>
                ) : (
                    <div><p className="text-sm text-gray-600">Giacenza Attuale: {item.quantity}</p></div>
                )}
                {item.quantitiesBySize && (
                    <div>
                         <label htmlFor="restock-size" className="block text-sm font-medium text-gray-700">{t('size')}</label>
                         <select 
                            id="restock-size" 
                            value={selectedSize} 
                            onChange={e => setSelectedSize(e.target.value)} 
                            required 
                            disabled={!!preselectedSize}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                         >
                            {availableSizes.map(size => <option key={size} value={size}>{size}</option>)}
                         </select>
                    </div>
                )}
                <div>
                    <label htmlFor="restock-qty" className="block text-sm font-medium text-gray-700">{t('inventory.quantity_to_add')}</label>
                    <input type="number" id="restock-qty" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                </div>
                <div className="flex justify-end pt-4 space-x-2 border-t">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">{t('cancel')}</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">{t('confirm')}</button>
                </div>
            </form>
        </Modal>
    );
};

export default RestockModal;