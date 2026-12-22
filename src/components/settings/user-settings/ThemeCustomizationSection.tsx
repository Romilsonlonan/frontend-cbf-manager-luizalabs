import React from 'react';
import { Palette } from 'lucide-react';
import type { Theme } from '@/context/ThemeContext';
import styles from './ThemeCustomizationSection.module.css';

interface ThemeCustomizationSectionProps {
    currentTheme: Theme;
    onThemeChange: (newTheme: Theme) => void;
}

const THEME_OPTIONS: Array<{
    value: Theme;
    label: string;
    background: string;
    surface: string;
    primary: string;
}> = [
    {
        value: 'light',
        label: 'Claro',
        background: '#f5f5f5',
        surface: '#ffffff',
        primary: '#009e8f',
    },
    {
        value: 'dark',
        label: 'Escuro',
        background: '#0f1018',
        surface: '#1a1c24',
        primary: '#00c7a8',
    },
    {
        value: 'purple',
        label: 'Roxo',
        background: '#170d2b',
        surface: '#2a174f',
        primary: '#8b5cf6',
    },
    {
        value: 'blue',
        label: 'Azul',
        background: '#0e1424',
        surface: '#1b2338',
        primary: '#3b82f6',
    },
    {
        value: 'green',
        label: 'Verde',
        background: '#071a17',
        surface: '#12312c',
        primary: '#10d9b0',
    },
];

const ThemeCustomizationSection: React.FC<ThemeCustomizationSectionProps> = ({
    currentTheme,
    onThemeChange,
}) => {
    return (
        <div className={styles.section}>
            <div className={styles.sectionHeader}>
                <div className={styles.iconBox}>
                    <Palette className={styles.icon} />
                </div>
                <div className={styles.headerText}>
                    <h2 className={styles.title}>Personalização de Tema</h2>
                    <p className={styles.subtitle}>Escolha a aparência da interface</p>
                </div>
            </div>

            <div className={styles.themeGrid} role="radiogroup" aria-label="Tema">
                {THEME_OPTIONS.map((option) => {
                    const isActive = currentTheme === option.value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            onClick={() => onThemeChange(option.value)}
                            className={`${styles.themeOption} ${isActive ? styles.themeOptionActive : ''}`}
                        >
                            <span className={styles.themePreview} style={{ backgroundColor: option.background }}>
                                <span className={styles.themePreviewBar} style={{ backgroundColor: option.surface }} />
                                <span className={styles.themePreviewDot} style={{ backgroundColor: option.primary }} />
                                <span className={styles.themePreviewCard} style={{ backgroundColor: option.surface }} />
                            </span>
                            <span className={styles.themeLabel}>{option.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default ThemeCustomizationSection;
