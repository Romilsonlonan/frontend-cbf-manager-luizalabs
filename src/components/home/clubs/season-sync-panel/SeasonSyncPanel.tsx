'use client';

import React from 'react';
import { Calendar, CheckCircle2, Clock, Download, RefreshCw } from 'lucide-react';
import { SeasonSyncStatusItem } from '@/lib/api';
import styles from './SeasonSyncPanel.module.css';

interface SeasonSyncPanelProps {
  seasons: SeasonSyncStatusItem[];
  syncingSeason: number | null;
  disabled?: boolean;
  onSyncSeason: (season: number) => void;
}

export const SeasonSyncPanel: React.FC<SeasonSyncPanelProps> = ({
  seasons,
  syncingSeason,
  disabled = false,
  onSyncSeason,
}) => {
  if (!seasons || seasons.length === 0) return null;

  const getBadge = (status: string) => {
    if (status === 'current') return { label: 'Temporada Atual', cls: styles.badgeCurrent };
    if (status === 'completed') return { label: 'Histórico · Encerrada', cls: styles.badgeCompleted };
    return { label: 'Próxima · Em breve', cls: styles.badgeUpcoming };
  };

  return (
    <section className={styles.panel} aria-label="Controle de sincronização por temporada">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>
            <Calendar className="h-4 w-4 text-emerald-400" />
            Sincronização Controlada por Temporada
          </h2>
          <p className={styles.panelSubtitle}>
            Importe cada temporada separadamente para manter o histórico limpo e comparável nas Estatísticas.
          </p>
        </div>
      </div>

      <div className={styles.seasonsGrid}>
        {seasons.map((item) => {
          const badge = getBadge(item.status);
          const isThisSyncing = syncingSeason === item.season;
          const isUpcoming = item.status === 'upcoming';

          return (
            <div
              key={item.season}
              className={`${styles.seasonCard} ${
                item.status === 'current' ? styles.seasonCardCurrent : ''
              }`}
            >
              <div>
                <div className={styles.cardTop}>
                  <span className={styles.yearLabel}>{item.season}</span>
                  <span className={badge.cls}>{badge.label}</span>
                </div>

                <div className="mt-2">
                  {item.is_synced ? (
                    <p className={styles.statsRow}>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>
                        <strong>{item.total_athletes}</strong> atletas ({item.goalkeepers_count} gol. ·{' '}
                        {item.field_players_count} linha)
                      </span>
                    </p>
                  ) : isUpcoming ? (
                    <p className={styles.statsRow}>
                      <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span className={styles.statsMuted}>0 atletas · campeonato ainda não iniciado</span>
                    </p>
                  ) : (
                    <p className={styles.statsMuted}>Ainda não sincronizada no banco</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                className={styles.syncBtn}
                disabled={disabled || syncingSeason !== null || isUpcoming}
                onClick={() => onSyncSeason(item.season)}
              >
                {isThisSyncing ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Importando {item.season}...
                  </>
                ) : isUpcoming ? (
                  'Aguardando início'
                ) : item.is_synced ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Atualizar {item.season}
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    Importar {item.season}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
