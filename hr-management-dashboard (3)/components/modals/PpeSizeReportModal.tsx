import React, { useMemo } from 'react';
import { User, InventoryItem, ItemType } from '../../types';
import Modal from '../common/Modal';

interface PpeSizeReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    users: User[];
    inventory: InventoryItem[];
}

const PpeSizeReportModal: React.FC<PpeSizeReportModalProps> = ({ isOpen, onClose, users, inventory }) => {
    const reportData = useMemo(() => {
        if (!isOpen) return [];
        
        const sizeNeeds: Record<string, Record<string, number>> = {};
        // FIX: Replaced non-existent 'availableSizes' property with 'quantitiesBySize' to correctly filter items with sizes.
        inventory.filter(i => i.type === ItemType.PPE && i.quantitiesBySize && Object.keys(i.quantitiesBySize).length > 0)
            .forEach(ppe => { sizeNeeds[ppe.name] = {}; });

        for (const user of users) {
            if (user.sizes) {
                for (const [itemName, size] of Object.entries(user.sizes)) {
                    if (sizeNeeds[itemName]) {
                        sizeNeeds[itemName][size] = (sizeNeeds[itemName][size] || 0) + 1;
                    }
                }
            }
        }
        return Object.entries(sizeNeeds).filter(([, sizes]) => Object.keys(sizes).length > 0);
    }, [isOpen, users, inventory]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Report DPI per Taglie">
            <div className="space-y-4">
                {reportData.length > 0 ? reportData.map(([itemName, sizes]) => (
                    <div key={itemName}>
                        <h4 className="font-semibold text-lg text-gray-800">{itemName}</h4>
                        <ul className="list-disc list-inside pl-4 mt-1 text-gray-600">
                            {Object.entries(sizes).map(([size, count]) => (
                                <li key={size}>Taglia <strong>{size}</strong>: {count} richiest{count > 1 ? 'i' : 'o'}</li>
                            ))}
                        </ul>
                    </div>
                )) : (
                    <p className="text-gray-500 text-center py-8">Nessuna taglia specificata dai dipendenti per gli articoli DPI in inventario.</p>
                )}
            </div>
        </Modal>
    );
};

export default PpeSizeReportModal;