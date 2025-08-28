import React, { useState, useEffect } from 'react';
import { InventoryItem, ItemType, ItemCategory, ManagedPpe } from '../../types';
import Modal from '../common/Modal';

interface AddItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddItem: (item: Omit<InventoryItem, 'id' | 'type'>, itemType: ItemType) => void;
    itemType: ItemType;
    managedPpe?: ManagedPpe[];
    onManagePpe: () => void;
    isAdmin: boolean;
    t: (key: string) => string;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose, onAddItem, itemType, managedPpe, onManagePpe, isAdmin, t }) => {
    const [name, setName] = useState(itemType === ItemType.PPE && managedPpe && managedPpe.length > 0 ? managedPpe[0].name : '');
    const [supplier, setSupplier] = useState('');
    const [additionalDescription, setAdditionalDescription] = useState('');
    const [category, setCategory] = useState<ItemCategory>(ItemCategory.OTHER);
    const [lowStockThreshold, setLowStockThreshold] = useState(1);
    const [isStockable, setIsStockable] = useState(true);
    const [hasSizes, setHasSizes] = useState(false);
    const [sizesString, setSizesString] = useState('');
    const [quantitiesBySize, setQuantitiesBySize] = useState<Record<string, number>>({});

    useEffect(() => {
        if (isOpen && itemType === ItemType.PPE && managedPpe && managedPpe.length > 0) {
            setName(managedPpe[0].name);
        } else if (isOpen) {
            setName('');
        }
    }, [isOpen, itemType, managedPpe]);
    
    const handleSizeQtyChange = (size: string, qty: number) => {
        setQuantitiesBySize(prev => ({ ...prev, [size]: qty }));
    };

    const parsedSizes = sizesString.split(',').map(s => s.trim()).filter(Boolean);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) { alert('Il nome dell\'articolo è obbligatorio.'); return; }

        const selectedPpe = itemType === ItemType.PPE ? managedPpe?.find(p => p.name === name) : undefined;
        const itemSupplier = itemType === ItemType.PPE ? (selectedPpe?.supplier || '') : supplier;
        
        const totalQuantity = isStockable 
            ? (hasSizes ? Object.values(quantitiesBySize).reduce((sum, qty) => sum + qty, 0) : 0) 
            : 0;

        const newItem: Omit<InventoryItem, 'id' | 'type'> = {
            name, supplier: itemSupplier, additionalDescription,
            category, quantity: totalQuantity, lowStockThreshold: isStockable ? lowStockThreshold : 0, isStockable,
            quantitiesBySize: (isStockable && hasSizes) ? quantitiesBySize : undefined,
        };

        onAddItem(newItem, itemType);
        
        if (itemType === ItemType.PPE && managedPpe && managedPpe.length > 0) setName(managedPpe[0].name); else setName('');
        setSupplier(''); setAdditionalDescription(''); setCategory(ItemCategory.OTHER);
        setLowStockThreshold(1); setIsStockable(true); setHasSizes(false); setSizesString(''); setQuantitiesBySize({});
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Aggiungi Nuovo Articolo: ${itemType}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <div className="flex justify-between items-center mb-1">
                        <label htmlFor="item-name" className="block text-sm font-medium text-gray-700">Nome Articolo</label>
                        {isAdmin && itemType === ItemType.PPE && (
                            <button type="button" onClick={onManagePpe} className="text-xs text-indigo-600 hover:underline">{t('manage_ppe')}</button>
                        )}
                    </div>
                    {itemType === ItemType.PPE && managedPpe && managedPpe.length > 0 ? (
                        <select id="item-name" value={name} onChange={e => setName(e.target.value)} required className="block w-full p-2 border border-gray-300 rounded-md bg-white">
                           {managedPpe.map(ppe => <option key={ppe.id} value={ppe.name}>{ppe.name}</option>)}
                        </select>
                    ) : (
                        <input type="text" id="item-name" value={name} onChange={e => setName(e.target.value)} required className="block w-full p-2 border border-gray-300 rounded-md" />
                    )}
                    {itemType === ItemType.PPE && (!managedPpe || managedPpe.length === 0) && (
                        <p className="text-xs text-red-500 mt-1">Nessun DPI gestito. Clicca su "Gestisci DPI" per definirli.</p>
                    )}
                </div>
                {itemType !== ItemType.PPE && (
                <div>
                    <label htmlFor="item-supplier" className="block text-sm font-medium text-gray-700">Fornitore</label>
                    <input type="text" id="item-supplier" value={supplier} onChange={e => setSupplier(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                )}
                <div>
                    <label htmlFor="item-category" className="block text-sm font-medium text-gray-700">Categoria</label>
                    <select id="item-category" value={category} onChange={e => setCategory(e.target.value as ItemCategory)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white">
                        {Object.values(ItemCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input id="isStockable" name="isStockable" type="checkbox" checked={isStockable} onChange={e => setIsStockable(e.target.checked)} className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded" />
                    </div>
                    <div className="ml-3 text-sm">
                        <label htmlFor="isStockable" className="font-medium text-gray-700">Gestito a magazzino</label>
                        <p className="text-gray-500">Seleziona per tracciare la quantità in giacenza. Deseleziona per articoli non a magazzino (es. servizi).</p>
                    </div>
                </div>
                {isStockable && (
                     <div>
                        <label htmlFor="item-threshold" className="block text-sm font-medium text-gray-700">Soglia Allerta Scorte</label>
                        <input type="number" id="item-threshold" value={lowStockThreshold} onChange={e => setLowStockThreshold(parseInt(e.target.value, 10))} min="0" required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                )}
                 <div>
                    <label htmlFor="item-add-desc" className="block text-sm font-medium text-gray-700">Descrizione Aggiuntiva (Opzionale)</label>
                    <textarea id="item-add-desc" value={additionalDescription} onChange={e => setAdditionalDescription(e.target.value)} rows={2} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                {itemType === ItemType.PPE && isStockable && (
                    <>
                        <div className="flex items-start">
                            <div className="flex items-center h-5">
                                <input id="hasSizes" name="hasSizes" type="checkbox" checked={hasSizes} onChange={e => setHasSizes(e.target.checked)} className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded" />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor="hasSizes" className="font-medium text-gray-700">Gestisci per Taglie</label>
                                <p className="text-gray-500">Seleziona per specificare quantità per ogni taglia.</p>
                            </div>
                        </div>
                        
                        {hasSizes && (
                            <div className="space-y-4 pt-4 border-t">
                                <div>
                                    <label htmlFor="item-sizes" className="block text-sm font-medium text-gray-700">Taglie Disponibili</label>
                                    <input type="text" id="item-sizes" value={sizesString} onChange={e => setSizesString(e.target.value)} placeholder="es. S, M, L, XL" className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                                    <p className="text-xs text-gray-500 mt-1">Inserisci le taglie separate da una virgola.</p>
                                </div>
                                {parsedSizes.length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Quantità Iniziale per Taglia</label>
                                        <div className="mt-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
                                            {parsedSizes.map(size => (
                                                <div key={size} className="flex items-center gap-2">
                                                    <label htmlFor={`qty-${size}`} className="font-semibold">{size}:</label>
                                                    <input type="number" id={`qty-${size}`} min="0" value={quantitiesBySize[size] || 0} onChange={e => handleSizeQtyChange(size, parseInt(e.target.value, 10) || 0)} className="w-full p-1 border border-gray-300 rounded-md"/>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
                <div className="flex justify-end pt-4 border-t mt-4 space-x-2">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Annulla</button>
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">Aggiungi Articolo</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddItemModal;