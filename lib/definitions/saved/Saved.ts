import { RaffleSearchResult } from '../../../components/explore/RaffleSearchCard';
import { NonprofitListItem } from '../nonprofits/Nonprofit';

// What the API returns for GET /users/me/saved-raffles
export interface SavedRaffle {
    saved_at: string;          // ISO timestamp
    raffle: RaffleSearchResult;
}

// What the API returns for GET /users/me/following
export interface FollowedOrg {
    followed_at: string;       // ISO timestamp
    nonprofit: NonprofitListItem;
}

export interface SavedResponse {
    raffles: SavedRaffle[];
    orgs: FollowedOrg[];
}
