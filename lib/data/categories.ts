import { apiFetch } from './client';
import { NullString, NullUUID } from './types';

export interface Category {
    id: string;
    parent_id: NullUUID;
    path: string;
    depth: number;
    name: string;
    slug: string;
    icon: NullString;
    sort_order: number;
    attribute_schema: Record<string, unknown>;
    is_active: boolean;
}

/** A row from v_category_item_counts (counts include subcategories). */
export interface CategoryWithCount extends Category {
    item_count: number;
}

export function listCategories() {
    return apiFetch<CategoryWithCount[]>('/categories', { auth: false });
}

export function getCategory(slug: string) {
    return apiFetch<Category>(`/categories/${encodeURIComponent(slug)}`, { auth: false });
}
