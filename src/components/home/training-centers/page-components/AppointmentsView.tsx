"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { AppointmentCalendar } from '../AppointmentCalendar';
import { Athlete, ClubSimpleResponse as Club } from '@/lib/types';
import { TRAINING_CENTERS_STRINGS } from '@/constants/training-centers.constants';
import styles from './AppointmentsView.module.css';

interface AppointmentsViewProps {
  athletes: Athlete[];
  clubs: Club[];
  onBack: () => void;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({ athletes, clubs, onBack }) => {
  return (
    <motion.div
      key="appointments"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className={styles.appointmentsContainer}
    >
      <div className={styles.breadcrumbRow}>
        <button
          type="button"
          onClick={onBack}
          className={styles.backButton}
          aria-label="Voltar para Gerenciar CT"
        >
          <ArrowLeft className={styles.backIcon} />
        </button>
        <span className={styles.breadcrumbText}>
          Gerenciar CT <span className="mx-1">/</span>{' '}
          <span className={styles.breadcrumbActive}>{TRAINING_CENTERS_STRINGS.APPOINTMENTS_TITLE}</span>
        </span>
      </div>

      <div className={styles.titleRow}>
        <CalendarDays className={styles.titleIcon} />
        <h2 className={styles.title}>{TRAINING_CENTERS_STRINGS.APPOINTMENTS_TITLE}</h2>
      </div>

      <AppointmentCalendar athletes={athletes} clubs={clubs} />
    </motion.div>
  );
};
