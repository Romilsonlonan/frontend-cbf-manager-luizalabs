"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { AthleteAvatar } from '@/components/home/statistics/AthleteAvatar';
import { AthleteDataForm } from '../AthleteDataForm';
import { ProgressDashboard } from '../ProgressDashboard';

const Anatomy3DCard = dynamic(
  () => import('../anatomy-3d/Anatomy3DCard').then((mod) => mod.Anatomy3DCard),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm text-muted-foreground">
        Carregando visualização 3D...
      </div>
    ),
  }
);
import { Athlete } from '@/lib/types';
import { TRAINING_CENTERS_STRINGS } from '@/constants/training-centers.constants';
import styles from './DetailView.module.css';

interface DetailViewProps {
  selectedAthlete: Athlete | null;
  onBack: () => void;
  onSaveSuccess: () => void;
}

export const DetailView: React.FC<DetailViewProps> = ({
  selectedAthlete,
  onBack,
  onSaveSuccess,
}) => {
  if (!selectedAthlete) return null;

  return (
    <motion.div
      key="detail"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.25 }}
      className={styles.container}
    >
      <div className={styles.header}>
        <Button variant="ghost" size="icon" onClick={onBack} className={styles.backButton}>
          <ArrowLeft className={styles.backIcon} />
        </Button>
        <AthleteAvatar
          name={selectedAthlete.name}
          photoUrl={selectedAthlete.photo_url || selectedAthlete.image_url}
          size="lg"
        />
        <div className={styles.titleGroup}>
          <h2 className={styles.title}>
            {TRAINING_CENTERS_STRINGS.ATHLETE_DETAILS}
          </h2>
          <p className={styles.subtitle}>
            Perfil e monitoramento clínico de {selectedAthlete.name}
            {selectedAthlete.age ? ` (${selectedAthlete.age} anos)` : ''}
          </p>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <AthleteDataForm
          athlete={selectedAthlete}
          onSaveSuccess={onSaveSuccess}
        />
        <ProgressDashboard athlete={selectedAthlete} />
        <Anatomy3DCard athlete={selectedAthlete} />
      </div>
    </motion.div>
  );
};
