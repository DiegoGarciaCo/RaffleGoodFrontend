/**
 * NONPROFIT ORG SCREEN TYPES
 * ──────────────────────────
 * Returned by GET /nonprofits/me
 */

export type SocialPlatform = 'instagram' | 'twitter' | 'facebook' | 'linkedin' | 'youtube';

export interface SocialLink {
    platform: SocialPlatform;
    url: string;
}

export interface BankAccount {
    id: string;
    bank_name: string;
    last4: string;
    account_type: 'checking' | 'savings';
    is_verified: boolean;
}

export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'owner' | 'admin' | 'member';
    joined_at: string;
}

export interface OrgNotificationPrefs {
    ticket_purchases: boolean;
    draw_reminders: boolean;
    new_followers: boolean;
    milestone_alerts: boolean;
}

export interface OrgProfile {
    id: string;
    name: string;
    description: string | null;
    logo_url: string | null;
    ein: string | null;
    is_verified: boolean;
    has_to_pay: boolean;
    categories: string[];
    website: string | null;
    phone: string | null;
    address: string | null;
    social_links: SocialLink[];
    created_at: string;
}

export interface OrgAllTime {
    total_raised: number;
    raffles_run: number;
    follower_count: number;
}

export interface OrgResponse {
    profile: OrgProfile;
    bank_account: BankAccount | null;
    team_members: TeamMember[];
    notification_prefs: OrgNotificationPrefs;
    all_time: OrgAllTime;
}
