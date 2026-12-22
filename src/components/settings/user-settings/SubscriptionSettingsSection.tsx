'use client';

import React, { useState } from 'react';
import { AlertTriangle, BarChart3, CheckCircle2, Crown, Headphones, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { PaymentModal } from '@/components/PaymentModal';
import styles from './SubscriptionSettingsSection.module.css';

export default function SubscriptionSettingsSection() {
  const { userPlan, trialDaysLeft } = useSubscription();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const isPremium = userPlan === 'premium';
  const isTrial = userPlan === 'premium_trial';

  const badgeClass = isPremium
    ? styles.badgePremium
    : isTrial
      ? styles.badgeTrial
      : styles.badgeFree;

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.iconBox}>
            <Crown className={styles.icon} />
          </div>
          <div className={styles.headerText}>
            <h2 className={styles.title}>Assinatura e Plano</h2>
            <p className={styles.subtitle}>Gerencie seu plano e benefícios exclusivos</p>
          </div>
        </div>
        <span className={`${styles.badge} ${badgeClass}`}>
          {isPremium ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
          {isPremium ? 'Premium Ativo' : isTrial ? 'Premium Trial' : 'Plano Gratuito'}
        </span>
      </div>

      <div className={styles.statusBox}>
        <div>
          <p className={styles.statusTitle}>
            {isPremium ? 'Você é um membro Premium' : isTrial ? 'Você está no período de teste' : 'Você está no plano gratuito'}
          </p>
          <p className={styles.statusText}>
            {isPremium
              ? 'Aproveite acesso ilimitado a todas as ferramentas.'
              : isTrial
                ? `Seu acesso expira em ${trialDaysLeft} dias.`
                : 'Faça o upgrade para liberar todo o potencial do sistema.'}
          </p>
        </div>
        <div className={styles.actions}>
          {(isTrial || userPlan === 'free') && (
            <button
              onClick={() => setIsPaymentModalOpen(true)}
              className={styles.upgradeButton}
            >
              <Zap className="h-4 w-4" />
              Gerenciar Premium
            </button>
          )}
          {(isPremium || isTrial) && (
            <button
              className={styles.cancelButton}
              onClick={() => {
                const action = isPremium ? 'cancelar sua assinatura' : 'encerrar seu período de teste';
                if (confirm(`Tem certeza que deseja ${action}? Você voltará para o plano gratuito e perderá acesso aos recursos avançados.`)) {
                  alert('Solicitação processada. Sua conta será revertida para o plano gratuito.');
                }
              }}
            >
              <ShieldCheck className="h-4 w-4" />
              {isPremium ? 'Desativar Premium' : 'Encerrar Trial'}
            </button>
          )}
        </div>
      </div>

      <div className={styles.benefits}>
        <div className={styles.benefit}>
          <Sparkles className={styles.benefitIcon} />
          <div>
            <p className={styles.benefitTitle}>Planos Nutricionais com IA</p>
            <p className={styles.benefitText}>Gere dietas personalizadas ilimitadas.</p>
          </div>
        </div>
        <div className={styles.benefit}>
          <BarChart3 className={styles.benefitIcon} />
          <div>
            <p className={styles.benefitTitle}>Relatórios de Desempenho</p>
            <p className={styles.benefitText}>Análises profundas dos seus atletas.</p>
          </div>
        </div>
        <div className={styles.benefit}>
          <ShieldCheck className={styles.benefitIcon} />
          <div>
            <p className={styles.benefitTitle}>Gestão de Clubes Ilimitada</p>
            <p className={styles.benefitText}>Sem restrições de quantidade.</p>
          </div>
        </div>
        <div className={styles.benefit}>
          <Headphones className={styles.benefitIcon} />
          <div>
            <p className={styles.benefitTitle}>Suporte Prioritário</p>
            <p className={styles.benefitText}>Atendimento VIP 24/7.</p>
          </div>
        </div>
      </div>

      {isTrial && trialDaysLeft <= 3 && (
        <div className={styles.warning}>
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Seu período de teste está acabando. Ative o plano premium agora para não perder seus dados e acesso.
          </p>
        </div>
      )}

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onPaymentSuccess={() => {
          setIsPaymentModalOpen(false);
          window.location.reload();
        }}
      />
    </section>
  );
}
