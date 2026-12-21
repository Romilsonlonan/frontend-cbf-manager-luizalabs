"use client";

import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, RefreshCcw, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { TeamLogo } from "@/components/icons/team-logos";
import { TeamStats, SortKey } from "@/lib/types";
import { HOME_STRINGS, GLOSSARY_ITEMS } from "@/constants/home.constants";
import styles from "./LeaderboardTable.module.css";

interface LeaderboardTableProps {
  data: TeamStats[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortConfig: { key: SortKey; direction: "asc" | "desc" };
  onSort: (key: SortKey) => void;
  isScraping: boolean;
  onRefresh: () => void;
  error: string | null;
  selectedSeason?: number;
  onSeasonChange?: (season: number) => void;
}

const SortableHeader: React.FC<{
  columnKey: SortKey;
  label: string;
  onSort: (key: SortKey) => void;
  sortConfig: { key: SortKey; direction: "asc" | "desc" };
}> = ({ columnKey, label, onSort, sortConfig }) => {
  const isSorted = sortConfig.key === columnKey;
  const Icon = isSorted
    ? sortConfig.direction === "desc"
      ? ArrowDown
      : ArrowUp
    : ArrowUpDown;

  return (
    <TableHead
      className={`${styles.tableHeadCenter} ${styles.sortableHeader}`}
      onClick={() => onSort(columnKey)}
    >
      <div className={styles.headerContent}>
        <span>{label}</span>
        <Icon className={styles.sortIcon} />
      </div>
    </TableHead>
  );
};

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({
  data,
  searchQuery,
  onSearchChange,
  sortConfig,
  onSort,
  isScraping,
  onRefresh,
  error,
  selectedSeason = 2026,
  onSeasonChange,
}) => {
  const sortedAndFilteredTeams = useMemo(() => {
    const filtered = [...data].filter((team) =>
      (team.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    const dir = sortConfig.direction === "asc" ? 1 : -1;
    const key = sortConfig.key;

    filtered.sort((a, b) => {
      const diff = Number(a[key] ?? 0) - Number(b[key] ?? 0);
      if (diff !== 0) return dir * diff;
      if (b.p !== a.p) return b.p - a.p;
      if (b.v !== a.v) return b.v - a.v;
      if (b.sg !== a.sg) return b.sg - a.sg;
      return (a.name || "").localeCompare(b.name || "");
    });

    return filtered;
  }, [searchQuery, data, sortConfig]);

  const getPositionClass = (index: number) => {
    const total = sortedAndFilteredTeams.length;
    if (index === 0) return styles.posFirst;
    if (index === 1) return styles.posSecond;
    if (index === 2) return styles.posThird;
    if (index < 4) return styles.libertadores;
    if (index < 6) return styles.preLibertadores;
    if (total >= 8 && index >= total - 4) return styles.relegation;
    return styles.neutral;
  };

  const getRowClass = (index: number) => {
    const total = sortedAndFilteredTeams.length;
    if (index === 0) return `${styles.tableRow} ${styles.rowFirst}`;
    if (index === 1) return `${styles.tableRow} ${styles.rowSecond}`;
    if (index === 2) return `${styles.tableRow} ${styles.rowThird}`;
    if (total >= 8 && index >= total - 4) return `${styles.tableRow} ${styles.rowRelegation}`;
    return styles.tableRow;
  };

  const formatSG = (sg: number) => (sg > 0 ? `+${sg}` : `${sg}`);

  return (
    <section className={styles.section}>
      {error && (
        <div className={styles.errorBanner}>
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            {HOME_STRINGS.RETRY_BUTTON}
          </Button>
        </div>
      )}

      <Card className={styles.leaderboardCard}>
        <CardHeader className={styles.cardHeader}>
          <div className={styles.cardHeaderTop}>
            <div className={styles.titleGroup}>
              <CardTitle className={styles.cardTitle}>
                {HOME_STRINGS.LEADERBOARD_TITLE} ({selectedSeason})
              </CardTitle>
              <CardDescription className={styles.cardDescription}>
                {HOME_STRINGS.LEADERBOARD_DESCRIPTION}
              </CardDescription>
            </div>

            <div className={styles.controlsRow}>
              <div className={styles.searchWrapper}>
                <Search className={styles.searchIcon} />
                <Input
                  placeholder={HOME_STRINGS.SEARCH_PLACEHOLDER}
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className={styles.searchInput}
                />
              </div>

              {onSeasonChange && (
                <select
                  aria-label="Selecionar temporada"
                  value={selectedSeason}
                  onChange={(e) => onSeasonChange(Number(e.target.value))}
                  disabled={isScraping}
                  className={styles.seasonSelect}
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={isScraping}
                className={styles.refreshButton}
              >
                {isScraping ? (
                  <LoadingSpinner className={styles.refreshIcon} />
                ) : (
                  <RefreshCcw className={styles.refreshIcon} />
                )}
                {HOME_STRINGS.REFRESH_BUTTON}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className={styles.cardBody}>
          <div className={styles.tableWrapper}>
            <Table>
              <TableHeader>
                <TableRow className={styles.tableHeaderRow}>
                  <TableHead className={styles.tableHeadCenter}>#</TableHead>
                  <TableHead className={styles.tableHead}>Clube</TableHead>
                  <SortableHeader columnKey="p" label="P" onSort={onSort} sortConfig={sortConfig} />
                  <TableHead className={styles.tableHeadCenter}>J</TableHead>
                  <SortableHeader columnKey="v" label="V" onSort={onSort} sortConfig={sortConfig} />
                  <SortableHeader columnKey="e" label="E" onSort={onSort} sortConfig={sortConfig} />
                  <SortableHeader columnKey="d" label="D" onSort={onSort} sortConfig={sortConfig} />
                  <SortableHeader columnKey="gp" label="GP" onSort={onSort} sortConfig={sortConfig} />
                  <SortableHeader columnKey="gc" label="GC" onSort={onSort} sortConfig={sortConfig} />
                  <TableHead className={styles.tableHeadCenter}>SG</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {sortedAndFilteredTeams.map((team, index) => (
                  <TableRow key={team.name || `team-${index}`} className={getRowClass(index)}>
                    <TableCell className={`${styles.positionCell} ${getPositionClass(index)}`}>
                      {index + 1}
                    </TableCell>

                    <TableCell className={styles.teamCell}>
                      <TeamLogo
                        teamName={team.name}
                        className={styles.teamLogo}
                      />
                      <span className={styles.teamName}>{team.name}</span>
                    </TableCell>

                    <TableCell className={styles.pointsCell}>{team.p}</TableCell>
                    <TableCell className={styles.statCell}>{team.j}</TableCell>
                    <TableCell className={styles.statCell}>{team.v}</TableCell>
                    <TableCell className={styles.statCell}>{team.e}</TableCell>
                    <TableCell className={styles.statCell}>{team.d}</TableCell>
                    <TableCell className={styles.statCell}>{team.gp}</TableCell>
                    <TableCell className={styles.statCell}>{team.gc}</TableCell>
                    <TableCell
                      className={`${styles.statCell} ${
                        team.sg > 0
                          ? styles.sgPositive
                          : team.sg < 0
                          ? styles.sgNegative
                          : ""
                      }`}
                    >
                      {formatSG(team.sg)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className={styles.glossarySection}>
            <h3 className={styles.glossaryTitle}>{HOME_STRINGS.GLOSSARY_TITLE}</h3>
            <div className={styles.glossaryGrid}>
              {GLOSSARY_ITEMS.map((item) => (
                <div key={item.key} className={styles.glossaryItem}>
                  <span className={styles.glossaryKey}>{item.key}:</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
