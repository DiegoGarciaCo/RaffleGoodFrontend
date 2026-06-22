/**
 * Generate a URL-safe slug from a raffle title.
 * "Community Food Pantry Fundraiser!" → "community-food-pantry-fundraiser"
 */
export function slugify(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')   // strip punctuation
        .replace(/[\s_-]+/g, '-')   // collapse whitespace/underscores to single dash
        .replace(/^-+|-+$/g, '');   // trim leading/trailing dashes
}
