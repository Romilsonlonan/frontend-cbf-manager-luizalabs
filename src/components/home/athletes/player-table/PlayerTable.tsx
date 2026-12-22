'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './PlayerTable.module.css';
import { AthleteAvatar } from '@/components/home/statistics/AthleteAvatar';
import { GoalkeeperResponse, FieldPlayerResponse } from '@/lib/types';
import type { PlayerStatsColumn } from '@/lib/definitions';

type PlayerType = GoalkeeperResponse | FieldPlayerResponse;

export const DEFAULT_PLAYERS_PAGE_SIZE = 20;

interface PlayerTableProps {
  players: PlayerType[];
  isLoading: boolean;
  error: string | null;
  columns?: PlayerStatsColumn[];
  title?: string;
  pageSize?: number;
}

function getVisiblePageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  if (currentPage > 3) pages.push('ellipsis');

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (currentPage < totalPages - 2) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export function PlayerTable({
  players,
  isLoading,
  error,
  columns,
  title,
  pageSize = DEFAULT_PLAYERS_PAGE_SIZE,
}: PlayerTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPlayers = players?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalPlayers / pageSize));

  // Volta para a página 1 sempre que o conjunto de jogadores filtrado mudar
  useEffect(() => {
    setCurrentPage(1);
  }, [players, pageSize]);

  const safePage = Math.min(currentPage, totalPages);

  const paginatedPlayers = useMemo(() => {
    if (!players || players.length === 0) return [];
    const startIndex = (safePage - 1) * pageSize;
    return players.slice(startIndex, startIndex + pageSize);
  }, [players, safePage, pageSize]);

  if (isLoading) {
    return (
      <div className={styles.playerTableContainer}>
        <p className={styles.playerTablePlaceholder}>Carregando jogadores...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.playerTableContainer}>
        <h3 className={styles.playerTableTitle}>Erro ao carregar jogadores</h3>
        <p className={styles.playerTablePlaceholder}>
          Ocorreu um erro: {error}. Por favor, verifique a conexão e a autenticação da API.
        </p>
      </div>
    );
  }

  if (!players || players.length === 0) {
    return (
      <div className={styles.playerTableContainer}>
        <h3 className={styles.playerTableTitle}>{title || 'Tabela de Jogadores'}</h3>
        <p className={styles.playerTablePlaceholder}>Nenhum jogador encontrado ou disponível.</p>
      </div>
    );
  }

  const isGoalkeeperTable =
    players[0].player_type === 'goalkeeper' ||
    (players[0].position || '').toLowerCase() === 'goleiro';

  const resolvedTitle =
    title || `Tabela de ${isGoalkeeperTable ? 'Goleiros' : 'Jogadores de Campo'}`;

  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalPlayers);
  const pageNumbers = getVisiblePageNumbers(safePage, totalPages);

  return (
    <div className={styles.playerTableContainer}>
      <div className={styles.headerRow}>
        <h3 className={styles.playerTableTitle}>{resolvedTitle}</h3>
        <span className={styles.countBadge}>
          {totalPlayers} {totalPlayers === 1 ? 'atleta' : 'atletas'}
        </span>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.playerTable}>
          <thead>
            <tr>
              {columns?.map((col) => (
                <th key={col.key}>{col.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedPlayers.map((player) => (
              <tr key={`${isGoalkeeperTable ? 'gk' : 'fp'}-${player.id}`}>
                {columns?.map((col) => (
                  <td key={col.key} className={styles.tableBodyCell}>
                    {col.key === 'name' ? (
                      <div className={styles.playerNameCell}>
                        <AthleteAvatar
                          name={player.name}
                          photoUrl={player.photo_url}
                          size="sm"
                        />
                        <span className={styles.playerNameText}>{player.name}</span>
                      </div>
                    ) : (
                      (player as any)[col.key] ?? 'N/A'
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className={styles.paginationBar}>
          <span className={styles.paginationInfo}>
            Mostrando {startItem}–{endItem} de {totalPlayers} atletas (Página {safePage} de {totalPages})
          </span>

          <div className={styles.paginationControls}>
            <button
              type="button"
              className={styles.pageButton}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />
              Anterior
            </button>

            {pageNumbers.map((item, idx) =>
              item === 'ellipsis' ? (
                <span key={`ellipsis-${idx}`} className={styles.pageEllipsis}>
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCurrentPage(item)}
                  className={`${styles.pageButton} ${
                    item === safePage ? styles.pageButtonActive : ''
                  }`}
                  aria-current={item === safePage ? 'page' : undefined}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              className={styles.pageButton}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Próxima página"
            >
              Próxima
              <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
