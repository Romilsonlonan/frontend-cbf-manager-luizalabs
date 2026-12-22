import { ClubSimpleResponse } from '@/lib/types';
import { SeasonSyncStatusItem } from '@/lib/api';

export type Club = ClubSimpleResponse;

export interface ClubsViewProps {
  clubs: Club[];
  seasonsStatus: SeasonSyncStatusItem[];
  loading: boolean;
  isDeleting: boolean;
  isSyncingEspn: boolean;
  isSyncingPlayers: boolean;
  syncingSeason: number | null;
  enrichingPhotosClubId: number | null;
  clubModalOpen: boolean;
  editModalOpen: boolean;
  clubToEdit: Club | null;
  onSetClubModalOpen: (open: boolean) => void;
  onSetEditModalOpen: (open: boolean) => void;
  onSetClubToEdit: (club: Club | null) => void;
  onDeleteClub: (clubId: number, clubName: string) => Promise<void>;
  onScrapePlayers: (clubId: number, clubName: string) => Promise<void>;
  onEnrichClubPhotos: (clubId: number, clubName: string) => Promise<void>;
  onSyncAllEspnClubs: () => Promise<void>;
  onSyncAllPlayers: (season?: number) => Promise<void>;
  onFetchClubs: () => Promise<void>;
}
