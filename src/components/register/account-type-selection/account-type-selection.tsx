'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Check, Crown, Shield, Sparkles } from 'lucide-react';
import { REGISTER_CONSTANTS } from '@/app/register/constants';
import styles from '@/app/register/register.module.css';

interface AccountTypeSelectionProps {
  onSelectAccountType: (type: 'basic' | 'premium') => void;
}

const AccountTypeSelection: React.FC<AccountTypeSelectionProps> = ({ onSelectAccountType }) => {
  const freePlan = REGISTER_CONSTANTS.PLANS.FREE;
  const premiumPlan = REGISTER_CONSTANTS.PLANS.PREMIUM_TRIAL;

  return (
    <div className={styles.selectionContainer}>
      <div className={styles.logoWrapper}>
        <img
          src={REGISTER_CONSTANTS.LOGO_SRC}
          alt={REGISTER_CONSTANTS.LOGO_ALT}
          className={styles.logoImage}
        />
      </div>

      <span className={styles.seasonPill}>
        <Sparkles className="h-3.5 w-3.5" />
        Temporada Oficial 2026 · CBF Manager
      </span>

      <h1 className={styles.selectionTitle}>Escolha o seu Plano</h1>
      <p className={styles.selectionSubtitle}>
        Comece gratuitamente com a Conta Básica ou desbloqueie todos os recursos de IA e
        sincronização ESPN por 14 dias grátis.
      </p>

      <div className={styles.plansGrid}>
        {/* Plano Básico */}
        <div className={styles.planCard}>
          <div>
            <div className={`${styles.planIconBox} ${styles.planIconBasic}`}>
              <Shield className="h-5 w-5" />
            </div>
            <h2 className={styles.planTitle}>{freePlan.name}</h2>
            <div className={styles.planPriceRow}>
              <span className={styles.planPrice}>{freePlan.price}</span>
              <span className={styles.planPeriod}>{freePlan.period}</span>
            </div>
            <p className={styles.planDesc}>{freePlan.description}</p>

            <ul className={styles.featureList}>
              {freePlan.features.map((feature) => (
                <li key={feature} className={styles.featureItem}>
                  <Check className={styles.featureCheckBasic} />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button
            type="button"
            onClick={() => onSelectAccountType('basic')}
            className={styles.submitBasic}
          >
            {freePlan.cta}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        {/* Plano Premium */}
        <div className={`${styles.planCard} ${styles.planCardPremium}`}>
          <span className={styles.recommendedBadge}>
            <Sparkles className="h-3 w-3" />
            {premiumPlan.badge}
          </span>

          <div>
            <div className={`${styles.planIconBox} ${styles.planIconPremium}`}>
              <Crown className="h-5 w-5" />
            </div>
            <h2 className={styles.planTitle}>{premiumPlan.name}</h2>
            <div className={styles.planPriceRow}>
              <span className={styles.planPrice}>{premiumPlan.price}</span>
              <span className={styles.planPeriod}>{premiumPlan.period}</span>
            </div>
            <p className={styles.planDesc}>{premiumPlan.description}</p>

            <ul className={styles.featureList}>
              {premiumPlan.features.map((feature) => (
                <li key={feature} className={styles.featureItem}>
                  <Check className={styles.featureCheckPremium} />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button
            type="button"
            onClick={() => onSelectAccountType('premium')}
            className={styles.submitPremium}
          >
            {premiumPlan.cta}
            <Crown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className={styles.footerRow}>
        {REGISTER_CONSTANTS.FOOTER_TEXT}{' '}
        <Link href="/login" className={styles.loginLink}>
          {REGISTER_CONSTANTS.FOOTER_LINK_TEXT}
        </Link>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400/80">
        {REGISTER_CONSTANTS.COPYRIGHT_TEXT}
      </p>
    </div>
  );
};

export default AccountTypeSelection;
