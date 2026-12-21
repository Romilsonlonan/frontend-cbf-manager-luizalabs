'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { FieldPlayerResponse, GoalkeeperResponse, Club } from '@/lib/types';
import { CalendarDays } from 'lucide-react';
import { AthleteAvatar } from './AthleteAvatar';
import styles from './StatisticsCards.module.css';

type AgeFilter = 'oldest' | 'youngest';
type PlayerStats = FieldPlayerResponse | GoalkeeperResponse;

interface AgeDashboardProps {
  selectedClub: string;
  selectedSeason?: number;
  refreshKey?: number;
}

export function AgeDashboard({
  selectedClub,
  selectedSeason = 2026,
  refreshKey = 0,
}: AgeDashboardProps) {
  const { token, onAuthError } = useAuth();
  const [topPlayers, setTopPlayers] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('oldest');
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

  const fetchTopPlayersByAge = useCallback(async () => {
    if (!token) {
      setError('Authentication token not found.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const clubId = selectedClub === 'Todos' ? undefined : clubs.find((club) => club.name === selectedClub)?.id;
      const data = await api.getTopPlayersByAge(token, ageFilter, clubId, onAuthError, selectedSeason);
      setTopPlayers(data);
    } catch (err) {
      console.error(`Failed to fetch top players by age (${ageFilter}):`, err);
      setError('Falha ao carregar distribuição de idade.');
    } finally {
      setLoading(false);
    }
  }, [token, ageFilter, selectedClub, selectedSeason, refreshKey, clubs, onAuthError]);

  useEffect(() => {
    fetchTopPlayersByAge();
  }, [fetchTopPlayersByAge]);

  const items = topPlayers.slice(0, 7);
  const maxAge = Math.max(40, ...items.map((p) => Number(p.age ?? 0)));
  const ticks = [0, 10, 20, 30, maxAge];

  return (
    <Card className={styles.glassCard}>
      <CardHeader className={styles.cardHeader}>
        <CardTitle className={styles.cardTitle}>
          <CalendarDays className={styles.titleIconBlue} />
          {ageFilter === 'oldest' ? 'Jogadores Mais Velhos' : 'Jogadores Mais Novos'}
        </CardTitle>

        <Select value={ageFilter} onValueChange={(value: AgeFilter) => setAgeFilter(value)}>
          <SelectTrigger className={`w-[170px] ${styles.darkSelectTrigger}`}>
            <SelectValue placeholder="Filtrar por Idade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="oldest">Mais Velhos</SelectItem>
            <SelectItem value="youngest">Mais Novos</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className={styles.cardBody}>
        {loading ? (
          <p className={styles.emptyState}>Carregando jogadores...</p>
        ) : error ? (
          <p className={styles.errorState}>{error}</p>
        ) : items.length === 0 ? (
          <p className={styles.emptyState}>Nenhum jogador encontrado para o filtro de idade selecionado.</p>
        ) : (
          <>
            <div className={styles.barList}>
              {items.map((player) => {
                const age = Number(player.age ?? 0);
                const widthPct = Math.max(16, Math.round((age / maxAge) * 100));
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
                        className={`${styles.barFill} ${styles.barFillAge}`}
                        style={{ width: `${widthPct}%` }}
                      >
                        <span className={styles.barValueLabel}>{age} anos</span>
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
