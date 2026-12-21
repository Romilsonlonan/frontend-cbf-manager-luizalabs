'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { FieldPlayerResponse, GoalkeeperResponse, Club } from '@/lib/types';
import { ShieldAlert, Handshake } from 'lucide-react';
import { AthleteAvatar } from './AthleteAvatar';
import styles from './StatisticsCards.module.css';

type StatisticFilter = 'fouls_suffered' | 'fouls_committed' | 'yellow_cards' | 'red_cards';
type PlayerStats = FieldPlayerResponse | GoalkeeperResponse;

interface FoulsCardsDashboardProps {
  selectedClub: string;
  selectedSeason?: number;
  refreshKey?: number;
}

function getUnit(stat: StatisticFilter, value: number): string {
  switch (stat) {
    case 'fouls_suffered':
    case 'fouls_committed':
      return value === 1 ? 'falta' : 'faltas';
    case 'yellow_cards':
      return value === 1 ? 'amarelo' : 'amarelos';
    case 'red_cards':
      return value === 1 ? 'vermelho' : 'vermelhos';
    default:
      return '';
  }
}

export function FoulsCardsDashboard({
  selectedClub,
  selectedSeason = 2026,
  refreshKey = 0,
}: FoulsCardsDashboardProps) {
  const { token, onAuthError } = useAuth();
  const [topPlayers, setTopPlayers] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statisticFilter, setStatisticFilter] = useState<StatisticFilter>('fouls_suffered');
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

  const fetchTopPlayersStats = useCallback(async () => {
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
      console.error(`Failed to fetch top players by ${statisticFilter}:`, err);
      setError('Falha ao carregar estatísticas disciplinares.');
    } finally {
      setLoading(false);
    }
  }, [token, statisticFilter, selectedClub, selectedSeason, refreshKey, clubs, onAuthError]);

  useEffect(() => {
    fetchTopPlayersStats();
  }, [fetchTopPlayersStats]);

  const getTitle = () => {
    switch (statisticFilter) {
      case 'fouls_suffered': return 'Mais Faltas Sofridas';
      case 'fouls_committed': return 'Mais Faltas Cometidas';
      case 'yellow_cards': return 'Mais Cartões Amarelos';
      case 'red_cards': return 'Mais Cartões Vermelhos';
      default: return 'Faltas e Cartões';
    }
  };

  const getBarClass = () => {
    if (statisticFilter === 'yellow_cards') return styles.barFillYellow;
    if (statisticFilter === 'red_cards') return styles.barFillRed;
    return styles.barFillFouls;
  };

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
          {statisticFilter === 'yellow_cards' || statisticFilter === 'red_cards' ? (
            <ShieldAlert className={styles.titleIconAmber} />
          ) : (
            <Handshake className={styles.titleIconEmerald} />
          )}
          {getTitle()}
        </CardTitle>

        <Select value={statisticFilter} onValueChange={(value: StatisticFilter) => setStatisticFilter(value)}>
          <SelectTrigger className={`w-[185px] ${styles.darkSelectTrigger}`}>
            <SelectValue placeholder="Filtrar por Estatística" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="fouls_suffered">Sofreu Faltas</SelectItem>
            <SelectItem value="fouls_committed">Cometeu Faltas</SelectItem>
            <SelectItem value="yellow_cards">Cartões Amarelos</SelectItem>
            <SelectItem value="red_cards">Cartões Vermelhos</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className={styles.cardBody}>
        {loading ? (
          <p className={styles.emptyState}>Carregando estatísticas...</p>
        ) : error ? (
          <p className={styles.errorState}>{error}</p>
        ) : items.length === 0 ? (
          <p className={styles.emptyState}>Nenhum jogador encontrado para a estatística selecionada.</p>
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
                        className={`${styles.barFill} ${getBarClass()}`}
                        style={{ width: `${widthPct}%` }}
                      >
                        <span className={styles.barValueLabel}>
                          {value} {getUnit(statisticFilter, value)}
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
