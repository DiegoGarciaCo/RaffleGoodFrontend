import { apiFetch } from './client';
import type { NullString } from './types';

/**
 * A nonprofit row from GET /nonprofits (Explore orgs tab). Shape matches the
 * frontend's NonprofitListItem. total_raised is already in dollars.
 */
export interface ListedNonprofit {
  id: string;
  name: string;
  description: NullString;
  image: NullString;
  ein: NullString;
  categories: string[];
  is_verified: boolean;
  is_following: boolean;
  active_raffles: number;
  total_raised: number;
  follower_count: number;
}

export function listNonprofits(
  params: { q?: string; limit?: number; offset?: number; sort?: string } = {}
) {
  return apiFetch<ListedNonprofit[]>('/nonprofits', {
    // auth is sent if present so is_following is accurate; guests still work.
    query: { q: params.q, limit: params.limit, offset: params.offset, sort: params.sort },
  });
}
