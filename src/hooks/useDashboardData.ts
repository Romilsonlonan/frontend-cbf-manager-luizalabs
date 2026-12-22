import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import type { TeamStats, SortKey } from '@/lib/types';
import { HOME_STRINGS } from '@/constants/home.constants';

const LEADERBOARD_CACHE_TTL = 5 * 60 * 1000;
const LEADERBOARD_CACHE_PREFIX = 'leaderboardCache';

const getLeaderboardCacheKey = (season: number) =>
  `${LEADERBOARD_CACHE_PREFIX}:${season}`;

const readLeaderboardCache = (season: number): TeamStats[] | null => {
  try {
    const raw = localStorage.getItem(getLeaderboardCacheKey(season));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.data)) return null;
    if (!parsed?.timestamp || Date.now() - parsed.timestamp > LEADERBOARD_CACHE_TTL) {
      return null;
    }
    return parsed.data as TeamStats[];
  } catch {
    return null;
  }
};

const writeLeaderboardCache = (season: number, data: TeamStats[]) => {
  try {
    localStorage.setItem(
      getLeaderboardCacheKey(season),
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Ignore storage errors (e.g. quota/private mode)
  }
};

export function useDashboardData() {
  const { token, onAuthError } = useAuth();

  /* ---------- Stats State ---------- */
  const [totalAthletes, setTotalAthletes] = useState<number | null>(null);
  const [totalClubs, setTotalClubs] = useState<number | null>(null);
  const [totalAppointmentsToday, setTotalAppointmentsToday] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  /* ---------- Leaderboard State ---------- */
  const [selectedSeason, setSelectedSeason] = useState<number>(2026);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
    key: 'p',
    direction: 'desc',
  });
  const [isScraping, setIsScraping] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<TeamStats[]>([]);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  /* ---------- UI State ---------- */
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const fetchLeaderboardData = useCallback(async (seasonToFetch?: number, force = false) => {
    if (!token) {
      setLeaderboardError(HOME_STRINGS.AUTH_ERROR_LOG);
      return;
    }
    const targetSeason = seasonToFetch ?? selectedSeason;

    if (!force) {
      const cached = readLeaderboardCache(targetSeason);
      if (cached) {
        setLeaderboardData(cached);
        setLeaderboardError(null);
        setIsScraping(false);
        return;
      }
    }

    setIsScraping(true);
    setLeaderboardError(null);
    try {
      const data = await api.scrapeBrasileiraoLeaderboard(token, onAuthError, targetSeason);
      setLeaderboardData(data);
      writeLeaderboardCache(targetSeason, data);
    } catch (err) {
      console.error('Failed to scrape leaderboard data:', err);
      setLeaderboardError(HOME_STRINGS.ERROR_LEADERBOARD);
    } finally {
      setIsScraping(false);
    }
  }, [token, onAuthError, selectedSeason]);

  const fetchDashboardData = useCallback(async () => {
    if (!token) {
      setDashboardError(HOME_STRINGS.AUTH_ERROR_LOG);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setDashboardError(null);
      const today = new Date().toISOString().split('T')[0];
      const [athletesCount, clubsCount, appointments] = await Promise.all([
        api.getTotalAthletesCount(token, onAuthError),
        api.getTotalClubsCount(token, onAuthError),
        api.getAppointments(token, today, today)
      ]);

      setTotalAthletes(athletesCount);
      setTotalClubs(clubsCount);
      setTotalAppointmentsToday(appointments.length);
    } catch (err) {
      console.error(err);
      setDashboardError(HOME_STRINGS.ERROR_DASHBOARD);
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    fetchLeaderboardData();
  }, [fetchLeaderboardData]);

  const handleSort = (key: SortKey) => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const sortedAndFilteredTeams = useMemo(() => {
    const filtered = [...leaderboardData].filter(team =>
      (team.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    filtered.sort((a, b) => {
      if (b.p !== a.p) return b.p - a.p;
      if (b.v !== a.v) return b.v - a.v;
      if (b.sg !== a.sg) return b.sg - a.sg;
      if (b.gp !== a.gp) return b.gp - a.gp;
      return (a.name || '').localeCompare(b.name || '');
    });

    return filtered;
  }, [searchQuery, leaderboardData]);

  return {
    // Data
    totalAthletes,
    totalClubs,
    totalAppointmentsToday,
    sortedAndFilteredTeams,
    leaderboardData,
    
    // Status
    loading,
    isScraping,
    dashboardError,
    leaderboardError,
    
    // UI State
    selectedSeason,
    searchQuery,
    sortConfig,
    isPaymentModalOpen,
    
    // Actions
    setSelectedSeason,
    setSearchQuery,
    setIsPaymentModalOpen,
    handleSort,
    refreshLeaderboard: () => fetchLeaderboardData(selectedSeason, true),
    refreshDashboard: fetchDashboardData
  };
}
