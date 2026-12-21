'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { FieldPlayerResponse, GoalkeeperResponse, Club } from '@/lib/types';
import { BarChart3 } from 'lucide-react';
import { AthleteAvatar } from './AthleteAvatar';
import styles from './StatisticsCards.module.css';

type StatisticFilter = 'goals' | 'assists' | 'total_shots' | 'shots_on_goal' | 'goals_conceded' | 'saves';

interface GoalsByAthleteDashboardProps {
  selectedClub: string;
  selectedSeason?: number;
  refreshKey?: number;
}

function getStatUnit(stat: StatisticFilter, value: number): string {
  switch (stat) {
    case 'goals': return value === 1 ? 'gol' : 'gols';
    case 'assists': return value === 1 ? 'assist.' : 'assists';
    case 'total_shots': return 'fin.';
    case 'shots_on_goal': return 'no gol';
    case 'goals_conceded': return 'GS';
    case 'saves': return value === 1 ? 'defesa' : 'defesas';
    default: return '';
  }
}

export function GoalsByAthleteDashboard({
  selectedClub,
  selectedSeason = 2026,
  refreshKey = 0,
}: GoalsByAthleteDashboardProps) {
  const { token, onAuthError } = useAuth();
  const [topPlayers, setTopPlayers] = useState<(FieldPlayerResponse | GoalkeeperResponse)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statisticFilter, setStatisticFilter] = useState<StatisticFilter>('goals');
  const [clubs, setClubs] = useState<Club[]>([]);

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const fetchedClubs = await api.getClubs(token!, onAuthError);
        setClubs(fetchedClubs);
      } catch (err) {
        console.error('Error fetching clubs:', err);
      }
    };
    if (token) {
      fetchClubs();
    }
  }, [token, onAuthError]);

  const fetchTopPlayers = useCallback(async () => {
    if (!token) {
      setError('Authentication token not found.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const clubId = selectedClub === 'Todos' ? undefined : clubs.find((club) => club.name === selectedClub)?.id;
      const data = await api.getTopPlayersByStatistic(token, statisticFilter, clubId, onAuthError, selectedSeason);
      setTopPlayers(data);
    } catch (err) {
      console.error('Failed to fetch top players by statistic:', err);
      setError('Falha ao carregar estatísticas por atleta.');
    } finally {
      setLoading(false);
    }
  }, [token, statisticFilter, selectedClub, selectedSeason, refreshKey, clubs, onAuthError]);

  useEffect(() => {
    fetchTopPlayers();
  }, [fetchTopPlayers]);

  const items = topPlayers.slice(0, 7);
  const maxVal = Math.max(
    1,
    ...items.map((p) => Number((p as any)[statisticFilter] ?? 0))
  );
  const axisMax = Math.ceil(maxVal / 4) * 4 || 4;
  const ticks = [0, Math.round(axisMax * 0.25), Math.round(axisMax * 0.5), Math.round(axisMax * 0.75), axisMax];

  return (
    <Card className={styles.glassCard}>
      <CardHeader className={styles.cardHeader}>
        <CardTitle className={styles.cardTitle}>
          <BarChart3 className={styles.titleIconEmerald} />
          Estatísticas por Atleta
        </CardTitle>

        <Select value={statisticFilter} onValueChange={(value: StatisticFilter) => setStatisticFilter(value)}>
          <SelectTrigger className={`w-[190px] ${styles.darkSelectTrigger}`}>
            <SelectValue placeholder="Filtrar por Estatística" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="goals">Total de Gols (G)</SelectItem>
            <SelectItem value="assists">Assistências (A)</SelectItem>
            <SelectItem value="total_shots">Finalizações (TC)</SelectItem>
            <SelectItem value="shots_on_goal">Chutes a Gol (CG)</SelectItem>
            <SelectItem value="goals_conceded">Gols Sofridos (GS)</SelectItem>
            <SelectItem value="saves">Defesas (D)</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className={styles.cardBody}>
        {loading ? (
          <p className={styles.emptyState}>Carregando estatísticas...</p>
        ) : error ? (
          <p className={styles.errorState}>{error}</p>
        ) : items.length === 0 ? (
          <p className={styles.emptyState}>Nenhum atleta encontrado para a estatística selecionada.</p>
        ) : (
          <>
            <div className={styles.barList}>
              {items.map((player) => {
                const value = Number((player as any)[statisticFilter] ?? 0);
                const widthPct = Math.max(12, Math.round((value / axisMax) * 100));
                return (
                  <div key={`${player.id}-${player.name}`} className={styles.barRow}>
                    <div className={styles.athleteInfo}>
                      <AthleteAvatar name={player.name} photoUrl={player.photo_url} />
                      <span className={styles.athleteName} title={player.name}>
                        {player.name}
                      </span>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={`${styles.barFill} ${styles.barFillGoals}`}
                        style={{ width: `${widthPct}%` }}
                      >
                        <span className={styles.barValueLabel}>
                          {value} {getStatUnit(statisticFilter, value)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={styles.axisRow}>
              <span />
              <div className={styles.axisTicks}>
                {ticks.map((t, i) => (
                  <span key={`${t}-${i}`}>{t}</span>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
