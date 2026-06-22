// Derive 1-2 letter initials from org name
export const getInitials = (name: string): string =>
    name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

// Consistent avatar background per org (deterministic from name)
const AVATAR_PALETTES = [
    { bg: '#E1F5EE', text: '#0F6E56' },
    { bg: '#B5D4F4', text: '#0C447C' },
    { bg: '#FAC775', text: '#633806' },
    { bg: '#F4C0D1', text: '#72243E' },
    { bg: '#C0DD97', text: '#27500A' },
    { bg: '#CECBF6', text: '#3C3489' },
    { bg: '#F5C4B3', text: '#712B13' },
];

export const getAvatarPalette = (name: string) => {
    const idx = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_PALETTES.length;
    return AVATAR_PALETTES[idx];
};

// Category display
const CATEGORY_META: Record<string, { emoji: string; label: string; bg: string; text: string }> = {
    environment: { emoji: '🌿', label: 'Environment', bg: '#E1F5EE', text: '#0F6E56' },
    health: { emoji: '🏥', label: 'Health', bg: '#FCEBEB', text: '#A32D2D' },
    education: { emoji: '📚', label: 'Education', bg: '#E6F1FB', text: '#0C447C' },
    animals: { emoji: '🐾', label: 'Animals', bg: '#FAEEDA', text: '#633806' },
    community: { emoji: '🏘️', label: 'Community', bg: '#FBEAF0', text: '#72243E' },
    arts: { emoji: '🎨', label: 'Arts', bg: '#EEEDFE', text: '#3C3489' },
    ocean: { emoji: '🌊', label: 'Ocean', bg: '#E1F5EE', text: '#0F6E56' },
};

export const getCategoryMeta = (cat: string) =>
    CATEGORY_META[cat.toLowerCase()] ?? { emoji: '✦', label: cat, bg: '#F1EFE8', text: '#444441' };

// Format currency
export const formatRaised = (amount: number): string => {
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}K`;
    return `$${amount}`;
};

// Star rating display
export const formatRating = (rating: number): string => rating.toFixed(1);

export const renderStars = (rating: number): string => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
};
