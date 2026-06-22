import { PrizeCategory } from '../lib/definitions/raffle/CreateRaffle';

/**
 * PRIZE CATEGORIES
 * ────────────────
 * Each category defines the dynamic attribute fields shown when it's selected.
 * The category describes WHAT is being won; attributes capture the specifics.
 *
 * In production these would come from the backend (with real category UUIDs).
 * Mocked here so the wizard works end to end.
 */

export const PRIZE_CATEGORIES: PrizeCategory[] = [
    {
        id: 'cat-electronics',
        label: 'Electronics',
        path: 'electronics',
        icon: 'phone-portrait-outline',
        fields: [
            { key: 'brand', label: 'Brand', type: 'text', placeholder: 'e.g. Sony', required: true },
            { key: 'model', label: 'Model', type: 'text', placeholder: 'e.g. PlayStation 5', required: true },
            { key: 'condition', label: 'Condition', type: 'select', options: ['New', 'Like new', 'Refurbished', 'Used'], required: true },
        ],
    },
    {
        id: 'cat-vehicles',
        label: 'Vehicles',
        path: 'vehicles',
        icon: 'car-outline',
        fields: [
            { key: 'make', label: 'Make', type: 'text', placeholder: 'e.g. Toyota', required: true },
            { key: 'model', label: 'Model', type: 'text', placeholder: 'e.g. Camry', required: true },
            { key: 'year', label: 'Year', type: 'number', placeholder: 'e.g. 2024', required: true },
            { key: 'color', label: 'Color', type: 'text', placeholder: 'e.g. Silver' },
            { key: 'mileage', label: 'Mileage', type: 'number', placeholder: 'e.g. 12000' },
        ],
    },
    {
        id: 'cat-clothing',
        label: 'Clothing',
        path: 'clothing',
        icon: 'shirt-outline',
        fields: [
            { key: 'gender', label: 'Gender', type: 'select', options: ['Unisex', 'Men', 'Women', 'Kids'], required: true },
            { key: 'size', label: 'Size', type: 'select', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size'], required: true },
            { key: 'color', label: 'Color', type: 'text', placeholder: 'e.g. Navy' },
            { key: 'brand', label: 'Brand', type: 'text', placeholder: 'e.g. Nike' },
        ],
    },
    {
        id: 'cat-home',
        label: 'Home & Garden',
        path: 'home-garden',
        icon: 'home-outline',
        fields: [
            { key: 'item_type', label: 'Item type', type: 'text', placeholder: 'e.g. Patio set', required: true },
            { key: 'brand', label: 'Brand', type: 'text', placeholder: 'e.g. Weber' },
            { key: 'condition', label: 'Condition', type: 'select', options: ['New', 'Like new', 'Used'] },
        ],
    },
    {
        id: 'cat-experiences',
        label: 'Experiences',
        path: 'experiences',
        icon: 'ticket-outline',
        fields: [
            { key: 'experience_type', label: 'Type', type: 'text', placeholder: 'e.g. Concert tickets', required: true },
            { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Nashville, TN' },
            { key: 'date', label: 'Date', type: 'text', placeholder: 'e.g. Aug 2026' },
        ],
    },
    {
        id: 'cat-cash',
        label: 'Cash',
        path: 'cash',
        icon: 'cash-outline',
        fields: [
            { key: 'amount', label: 'Cash amount', type: 'number', placeholder: 'e.g. 1000', required: true },
            { key: 'delivery', label: 'Delivery', type: 'select', options: ['Check', 'Bank transfer', 'Digital'] },
        ],
    },
    {
        id: 'cat-other',
        label: 'Other',
        path: 'other',
        icon: 'gift-outline',
        fields: [
            { key: 'item_name', label: 'Item name', type: 'text', placeholder: 'Describe the prize', required: true },
        ],
    },
];

export function categoryById(id: string): PrizeCategory | undefined {
    return PRIZE_CATEGORIES.find(c => c.id === id);
}
