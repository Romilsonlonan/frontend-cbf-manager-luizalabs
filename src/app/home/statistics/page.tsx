'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  api,
  DEFAULT_SEASON,
  SeasonSyncStatusItem,
  getSeasonsSyncStatus,
  scrapeClubPlayers,
  syncAllClubsPlayers,
} from '@/lib/api';
import { Club } from '@/lib/definitions';
import { useLoading } from '@/context/LoadingContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Download, Info, RefreshCw } from 'lucide-react';
import { StatisticsHeader } from '@/components/home/statistics/StatisticsHeader';
import { StatisticsLayout } from '@/components/home/statistics/StatisticsLayout';
import { StatisticsDashboards } from '@/components/home/statistics/StatisticsDashboards';
import { STATISTICS_STRINGS } from '@/constants/statistics.constants';

export default function StatisticsPage() {
  const { token, onAuthError } = useAuth();
  const { startLoading, stopLoading } = useLoading();
  const { toast } = useToast();

  const [selectedClub, setSelectedClub] = useState<string>(STATISTICS_STRINGS.ALL_CLUBS);
  const [selectedSeason, setSelectedSeason] = useState<number>(DEFAULT_SEASON);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [seasonsStatus, setSeasonsStatus] = useState<SeasonSyncStatusItem[]>([]);

  const loadSeasonsStatus = useCallback(async () => {
    try {
      const res = await getSeasonsSyncStatus(token);
      setSeasonsStatus(res.seasons);
    } catch (err) {
      console.error('Erro ao buscar status de temporadas:', err);
    }
  }, [token]);

  useEffect(() => {
    const fetchClubs = async () => {
      if (!token) {
        console.error(STATISTICS_STRINGS.AUTH_ERROR_LOG);
        return;
      }
      try {
        startLoading();
        const [fetchedClubs] = await Promise.all([
          api.getClubs(token, onAuthError),
          loadSeasonsStatus(),
        ]);
        setClubs(fetchedClubs);
      } catch (error) {
        console.error(STATISTICS_STRINGS.ERROR_FETCHING_CLUBS, error);
      } finally {
        stopLoading();
      }
    };
    fetchClubs();
  }, [token, onAuthError, startLoading, stopLoading, loadSeasonsStatus]);

  const handleRefreshSeasonData = async () => {
    if (!token) return;
    setIsRefreshing(true);
    try {
      if (selectedClub === STATISTICS_STRINGS.ALL_CLUBS) {
        const res = await syncAllClubsPlayers(selectedSeason, token);
        toast({
          title: `Temporada ${selectedSeason} atualizada!`,
          description: `${res.clubs_synced} clubes sincronizados (${res.new_count} novos, ${res.updated_count} atualizados).`,
          variant: 'success',
        });
      } else {
        const club = clubs.find((c) => c.name === selectedClub);
        if (club) {
          const res: any = await scrapeClubPlayers(club.id, token, onAuthError, selectedSeason);
          toast({
            title: `${club.name} (${selectedSeason}) atualizado!`,
            description: `${res.total_count ?? 0} atletas sincronizados da ESPN.`,
            variant: 'success',
          });
        }
      }
      await loadSeasonsStatus();
      setRefreshKey((k) => k + 1);
    } catch (error: any) {
      toast({
        title: `Sem dados ou erro em ${selectedSeason}`,
        description: error?.message || `Não foi possível atualizar a temporada ${selectedSeason}.`,
        variant: 'destructive',
      });
      setRefreshKey((k) => k + 1);
    } finally {
      setIsRefreshing(false);
    }
  };

  const activeSeasonStatus = seasonsStatus.find((s) => s.season === selectedSeason);
  const isSeasonEmpty = Boolean(activeSeasonStatus && !activeSeasonStatus.is_synced);
  const isUpcomingSeason = activeSeasonStatus?.status === 'upcoming';

  return (
    <StatisticsLayout>
      <StatisticsHeader
        clubs={clubs}
        selectedClub={selectedClub}
        selectedSeason={selectedSeason}
        isRefreshing={isRefreshing}
        onClubChange={setSelectedClub}
        onSeasonChange={setSelectedSeason}
        onRefresh={handleRefreshSeasonData}
      />

      {isSeasonEmpty && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-[#101a24]/90 px-4 py-3.5 text-sm text-slate-200 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <Info className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              {isUpcomingSeason
                ? `A temporada ${selectedSeason} ainda não começou na ESPN (dados zerados até o início do campeonato).`
                : `A temporada ${selectedSeason} ainda não foi importada para o banco. Importe agora para visualizar o histórico comparativo.`}
            </span>
          </div>

          {!isUpcomingSeason && (
            <button
              type="button"
              onClick={handleRefreshSeasonData}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/45 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 hover:text-white disabled:opacity-50 shrink-0 transition-colors"
            >
              {isRefreshing ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Importando {selectedSeason}...
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Importar temporada {selectedSeason}
                </>
              )}
            </button>
          )}
        </div>
      )}

      <StatisticsDashboards
        selectedClub={selectedClub}
        selectedSeason={selectedSeason}
        refreshKey={refreshKey}
      />
    </StatisticsLayout>
  );
}
