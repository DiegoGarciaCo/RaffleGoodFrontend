import { apiFetch } from './client';
import { Pagination, NullString, NullTime } from './types';
import { Nonprofit, SocialLink } from './nonprofits';

export interface TeamMember {
  nonprofit_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'member';
  mode: string;
  created_at: string;
  user_name: string;
  user_email: string;
}

export interface BankAccount {
  id: string;
  nonprofit_id: string;
  processor: string;
  processor_account_id: NullString;
  bank_name: NullString;
  last4: NullString;
  account_type: NullString;
  is_verified: boolean;
  created_at: string;
}

export interface MyOrgResponse {
  profile: Nonprofit;
  team: TeamMember[];
  social_links: SocialLink[];
  bank_account: BankAccount;
  all_time: {
    total_raised_cents: number;
    raffles_run: number;
    follower_count: number;
  };
}

export function getMyOrg() {
  return apiFetch<MyOrgResponse>('/nonprofits/me');
}

export function updateOrgProfile(body: {
  name: string;
  description: string;
  image: string;
  categories: string[];
}) {
  return apiFetch<Nonprofit>('/nonprofits/me', { method: 'PATCH', body });
}

export function updateOrgContact(body: { website: string; phone: string; address: string }) {
  return apiFetch<Nonprofit>('/nonprofits/me/contact', { method: 'PATCH', body });
}

// ── Verification (CharityAPI / IRS EIN lookup) ───────────────────────────────

export interface VerifyResponse {
  is_verified: boolean;
  is_church: boolean;        // IRS foundation code 10 → fee-exempt
  has_to_pay: boolean;       // false for churches, true otherwise
  organization_name: string;
  subsection: string;        // e.g. "3" for 501(c)(3)
  ntee_cd: string;
}

// Verifies the authed org against IRS records by EIN. On success the server
// records the verification and sets hasToPay (false for churches).
export function verifyNonprofit(ein: string) {
  return apiFetch<VerifyResponse>('/nonprofits/me/verify', {
    method: 'POST',
    body: { ein },
  });
}

export function listTeam() {
  return apiFetch<TeamMember[]>('/nonprofits/me/team');
}

export interface Payout {
  id: string;
  nonprofit_id: string;
  raffle_item_id: { UUID: string; Valid: boolean };
  amount_cents: number;
  status: string;
  processor_payout_id: NullString;
  paid_at: NullTime;
  created_at: string;
}

export function listPayouts(params: Pagination = {}) {
  return apiFetch<Payout[]>('/nonprofits/me/payouts', {
    query: { limit: params.limit, offset: params.offset },
  });
}

export function updateOrgNotificationPrefs(prefs: Record<string, boolean>) {
  return apiFetch<unknown>('/nonprofits/me/notification-preferences', {
    method: 'PATCH',
    body: prefs,
  });
}
