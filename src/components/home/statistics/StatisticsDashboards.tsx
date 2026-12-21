"use client";

import React from 'react';
import { GoalsByAthleteDashboard } from './GoalsByAthleteDashboard';
import { FoulsCardsDashboard } from './FoulsCardsDashboard';
import { AgeDashboard } from './AgeDashboard';
import { NationalityDonutChart } from './NationalityDonutChart';
import styles from './StatisticsDashboards.module.css';

interface StatisticsDashboardsProps {
  selectedClub: string;
  selectedSeason: number;
  refreshKey?: number;
}

export const StatisticsDashboards: React.FC<StatisticsDashboardsProps> = ({
  selectedClub,
  selectedSeason,
  refreshKey = 0,
}) => {
  return (
    <div className={styles.dashboardsContainer}>
      <div className={styles.topGrid}>
        <GoalsByAthleteDashboard
          selectedClub={selectedClub}
          selectedSeason={selectedSeason}
          refreshKey={refreshKey}
        />
        <FoulsCardsDashboard
          selectedClub={selectedClub}
          selectedSeason={selectedSeason}
          refreshKey={refreshKey}
        />
      </div>
      <div className="mt-8">
        <NationalityDonutChart
          selectedClub={selectedClub}
          selectedSeason={selectedSeason}
          refreshKey={refreshKey}
        />
      </div>
      <AgeDashboard
        selectedClub={selectedClub}
        selectedSeason={selectedSeason}
        refreshKey={refreshKey}
      />
    </div>
  );
};
