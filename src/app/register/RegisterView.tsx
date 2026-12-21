'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountTypeSelection, RegisterForm } from '@/components/register';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Briefcase,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  PlusCircle,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { REGISTER_CONSTANTS, PROFESSIONS } from './constants';
import { RegisterViewProps } from './types';
import styles from './register.module.css';

export const RegisterView: React.FC<RegisterViewProps> = ({
  accountType,
  showPassword,
  error,
  onSelectAccountType,
  onBackToSelection,
  onTogglePasswordVisibility,
  onSubmit,
}) => {
  if (!accountType) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.backdropOverlay} />
        <div className={styles.contentLayer}>
          <AccountTypeSelection onSelectAccountType={onSelectAccountType} />
        </div>
      </div>
    );
  }

  const isPremium = accountType === 'premium';

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.backdropOverlay} />
      <div className={styles.contentLayer}>
        <div
          className={`${styles.registerCard} ${
            isPremium ? styles.registerCardPremium : ''
          }`}
        >
          <button
            type="button"
            onClick={onBackToSelection}
            className={styles.backLink}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Comparar planos
          </button>

          <div className={styles.logoWrapper}>
            <img
              src={REGISTER_CONSTANTS.LOGO_SRC}
              alt={REGISTER_CONSTANTS.LOGO_ALT}
              className={styles.logoImage}
            />
          </div>

          <h1 className={styles.title}>
            {isPremium
              ? REGISTER_CONSTANTS.TITLE_PREMIUM
              : REGISTER_CONSTANTS.TITLE_BASIC}
          </h1>
          <p className={styles.subtitle}>
            {isPremium
              ? REGISTER_CONSTANTS.SUBTITLE_PREMIUM
              : REGISTER_CONSTANTS.SUBTITLE_BASIC}
          </p>

          {/* Alternância rápida entre Básico e Premium */}
          <div className={styles.planSwitcher} role="tablist" aria-label="Tipo de conta">
            <button
              type="button"
              role="tab"
              aria-selected={!isPremium}
              onClick={() => onSelectAccountType('basic')}
              className={`${styles.planTab} ${
                !isPremium ? styles.planTabBasicActive : ''
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Básico (Grátis)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isPremium}
              onClick={() => onSelectAccountType('premium')}
              className={`${styles.planTab} ${
                isPremium ? styles.planTabPremiumActive : ''
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              Premium (14d)
            </button>
          </div>

          <RegisterForm onSubmit={onSubmit} className={styles.form}>
            <div className={styles.fieldGroup}>
              <Label htmlFor="nome-completo" className={styles.fieldLabel}>
                {REGISTER_CONSTANTS.LABEL_FULL_NAME}
              </Label>
              <div className={styles.inputWrapper}>
                <User className={styles.inputIcon} />
                <Input
                  id="nome-completo"
                  name="full-name"
                  placeholder={REGISTER_CONSTANTS.PLACEHOLDER_FULL_NAME}
                  className={styles.darkInput}
                  required
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <Label htmlFor="email" className={styles.fieldLabel}>
                {REGISTER_CONSTANTS.LABEL_EMAIL}
              </Label>
              <div className={styles.inputWrapper}>
                <Mail className={styles.inputIcon} />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={REGISTER_CONSTANTS.PLACEHOLDER_EMAIL}
                  className={styles.darkInput}
                  required
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <Label htmlFor="profession" className={styles.fieldLabel}>
                {REGISTER_CONSTANTS.LABEL_PROFESSION}
              </Label>
              <div className={styles.inputWrapper}>
                <Briefcase className={styles.inputIcon} />
                <Select name="profession" required>
                  <SelectTrigger id="profession" className={styles.selectTrigger}>
                    <SelectValue
                      placeholder={REGISTER_CONSTANTS.PLACEHOLDER_PROFESSION}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFESSIONS.map((prof) => (
                      <SelectItem key={prof} value={prof}>
                        {prof}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <Label htmlFor="senha" className={styles.fieldLabel}>
                {REGISTER_CONSTANTS.LABEL_PASSWORD}
              </Label>
              <div className={styles.inputWrapper}>
                <Lock className={styles.inputIcon} />
                <Input
                  id="senha"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={REGISTER_CONSTANTS.PLACEHOLDER_PASSWORD}
                  className={`${styles.darkInput} ${styles.passwordInput}`}
                  required
                />
                <button
                  type="button"
                  onClick={onTogglePasswordVisibility}
                  className={styles.togglePasswordBtn}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <input type="hidden" name="account-type" value={accountType} />

            {error && <div className={styles.errorBox}>{error}</div>}

            <Button
              type="submit"
              className={isPremium ? styles.submitPremium : styles.submitBasic}
            >
              {isPremium ? (
                <>
                  {REGISTER_CONSTANTS.BUTTON_SUBMIT_PREMIUM}
                  <Sparkles className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  {REGISTER_CONSTANTS.BUTTON_SUBMIT}
                  <PlusCircle className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </RegisterForm>

          <div className={styles.footerRow}>
            {REGISTER_CONSTANTS.FOOTER_TEXT}{' '}
            <Link href="/login" className={styles.loginLink}>
              {REGISTER_CONSTANTS.FOOTER_LINK_TEXT}
            </Link>
          </div>

          <p className={styles.copyright}>{REGISTER_CONSTANTS.COPYRIGHT_TEXT}</p>
        </div>
      </div>
    </div>
  );
};
