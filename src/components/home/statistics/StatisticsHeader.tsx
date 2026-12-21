"use client";

import React from 'react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, RefreshCw, Shield } from 'lucide-react';
import { Club } from '@/lib/definitions';
import { SUPPORTED_SEASONS, resolveClubImageUrl } from '@/lib/api';
import { STATISTICS_STRINGS } from '@/constants/statistics.constants';
import styles from './StatisticsHeader.module.css';

interface StatisticsHeaderProps {
  clubs: Club[];
  selectedClub: string;
  selectedSeason: number;
  isRefreshing: boolean;
  onClubChange: (clubName: string) => void;
  onSeasonChange: (season: number) => void;
  onRefresh: () => void;
}

export const StatisticsHeader: React.FC<StatisticsHeaderProps> = ({
  clubs,
  selectedClub,
  selectedSeason,
  isRefreshing,
  onClubChange,
  onSeasonChange,
  onRefresh,
}) => {
  const activeClub = clubs.find((c) => c.name === selectedClub);
  const activeShield = resolveClubImageUrl((activeClub as any)?.shield_image_url);

  return (
    <Card className={styles.headerCard}>
      <CardHeader className={styles.cardHeader}>
        <div className={styles.titleWrapper}>
          <CardTitle className={styles.title}>{STATISTICS_STRINGS.PAGE_TITLE}</CardTitle>
          <CardDescription className={styles.description}>
            Análise comparativa dos atletas da temporada {selectedSeason}.
          </CardDescription>
        </div>

        <div className={styles.controlsGroup}>
          <Select value={selectedClub} onValueChange={onClubChange}>
            <SelectTrigger className={styles.selectTrigger}>
              <div className={styles.clubOption}>
                {activeShield ? (
                  <img
                    src={activeShield}
                    alt={selectedClub}
                    className={styles.clubShield}
                  />
                ) : (
                  <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
                )}
                <SelectValue placeholder={STATISTICS_STRINGS.SELECT_CLUB_PLACEHOLDER} />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={STATISTICS_STRINGS.ALL_CLUBS}>
                {STATISTICS_STRINGS.ALL_CLUBS}
              </SelectItem>
              {clubs.map((club) => (
                <SelectItem key={club.id} value={club.name}>
                  {club.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className={styles.refreshButton}
            title={`Sincronizar dados da ESPN para ${selectedClub} (${selectedSeason})`}
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Atualizando...' : 'Atualizar'}
          </button>

          <div className={styles.seasonWrapper}>
            <Calendar className={styles.seasonIcon} />
            <select
              aria-label="Selecionar temporada"
              value={selectedSeason}
              onChange={(e) => onSeasonChange(Number(e.target.value))}
              disabled={isRefreshing}
              className={styles.seasonSelect}
            >
              {SUPPORTED_SEASONS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
};
