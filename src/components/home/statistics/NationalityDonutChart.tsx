'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Globe } from 'lucide-react';
import { useNationalityData } from '@/hooks/useNationalityData';
import styles from './StatisticsCards.module.css';

interface NationalityDonutChartProps {
  selectedClub: string;
  selectedSeason?: number;
  refreshKey?: number;
}

const COLORS = ['#38bdf8', '#fbbf24'];

export function NationalityDonutChart({
  selectedClub,
  selectedSeason = 2026,
  refreshKey = 0,
}: NationalityDonutChartProps) {
  const { data, loading, error } = useNationalityData(selectedClub, selectedSeason, refreshKey);

  const brazilians = data[0]?.value ?? 0;
  const foreigners = data[1]?.value ?? 0;
  const total = brazilians + foreigners;
  const brazilPct = total > 0 ? Math.round((brazilians / total) * 100) : 0;
  const foreignPct = total > 0 ? 100 - brazilPct : 0;

  return (
    <Card className={styles.glassCard}>
      <CardHeader className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <CardTitle className={styles.cardTitle}>
            <Globe className={styles.titleIconBlue} />
            Brasileiros vs Estrangeiros
          </CardTitle>
          <p className={styles.cardSubtitle}>Distribuição por nacionalidade no elenco</p>
        </div>
      </CardHeader>

      <CardContent className={styles.cardBody}>
        {loading ? (
          <p className={styles.emptyState}>Carregando distribuição...</p>
        ) : error ? (
          <p className={styles.errorState}>{error}</p>
        ) : total === 0 ? (
          <p className={styles.emptyState}>Nenhum dado de nacionalidade disponível.</p>
        ) : (
          <div className={styles.nationalityGrid}>
            <div className={styles.nationalityStats}>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Total de Atletas</span>
                <span className={styles.summaryValue}>{total}</span>
              </div>

              <div className={styles.progressBlock}>
                <div className={styles.progressHeader}>
                  <span className={styles.progressName}>🇧🇷 Brasileiros</span>
                  <span className={styles.progressPctBlue}>
                    {brazilPct}% ({brazilians} atletas)
                  </span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFillBlue}
                    style={{ width: `${brazilPct}%` }}
                  />
                </div>
              </div>

              <div className={styles.progressBlock}>
                <div className={styles.progressHeader}>
                  <span className={styles.progressName}>🌍 Estrangeiros</span>
                  <span className={styles.progressPctAmber}>
                    {foreignPct}% ({foreigners} atletas)
                  </span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFillAmber}
                    style={{ width: `${foreignPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className={styles.donutWrapper}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={72}
                    outerRadius={106}
                    paddingAngle={4}
                    stroke="none"
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f1923',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: '0.65rem',
                      color: '#f8fafc',
                      fontSize: '0.8rem',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className={styles.donutCenterLabel}>
                <span className={styles.donutCenterNumber}>{total} Atletas</span>
                <span className={styles.donutCenterSub}>Total</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
