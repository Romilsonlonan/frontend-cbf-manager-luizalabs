import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import styles from './ChangePasswordSection.module.css';

interface ChangePasswordSectionProps {
    onChangePassword: (oldPass: string, newPass: string) => void;
}

const ChangePasswordSection: React.FC<ChangePasswordSectionProps> = ({ onChangePassword }) => {
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmNewPassword) {
            setError('As novas senhas não coincidem!');
            return;
        }
        setError('');
        onChangePassword(oldPassword, newPassword);
        setOldPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
    };

    return (
        <div className={styles.section}>
            <div className={styles.sectionHeader}>
                <div className={styles.iconBox}>
                    <Lock className={styles.icon} />
                </div>
                <div className={styles.headerText}>
                    <h2 className={styles.title}>Alterar Senha</h2>
                    <p className={styles.subtitle}>Mantenha sua conta protegida</p>
                </div>
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label htmlFor="old-password" className={styles.label}>Senha Atual</label>
                    <div className={styles.inputWrapper}>
                        <KeyRound className={styles.inputIcon} />
                        <input
                            type={showOld ? 'text' : 'password'}
                            id="old-password"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className={styles.input}
                        />
                        <button
                            type="button"
                            onClick={() => setShowOld((v) => !v)}
                            className={styles.togglePassword}
                            aria-label={showOld ? 'Ocultar senha atual' : 'Mostrar senha atual'}
                        >
                            {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="new-password" className={styles.label}>Nova Senha</label>
                    <div className={styles.inputWrapper}>
                        <Lock className={styles.inputIcon} />
                        <input
                            type={showNew ? 'text' : 'password'}
                            id="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Digite a nova senha"
                            className={styles.input}
                        />
                        <button
                            type="button"
                            onClick={() => setShowNew((v) => !v)}
                            className={styles.togglePassword}
                            aria-label={showNew ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                        >
                            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="confirm-new-password" className={styles.label}>Confirmar Nova Senha</label>
                    <div className={styles.inputWrapper}>
                        <Lock className={styles.inputIcon} />
                        <input
                            type={showConfirm ? 'text' : 'password'}
                            id="confirm-new-password"
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            placeholder="Confirme a nova senha"
                            className={styles.input}
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm((v) => !v)}
                            className={styles.togglePassword}
                            aria-label={showConfirm ? 'Ocultar confirmação' : 'Mostrar confirmação'}
                        >
                            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <div className={styles.actions}>
                    <button type="submit" className={styles.saveButton}>
                        <ShieldCheck className="h-4 w-4" />
                        Atualizar Senha
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChangePasswordSection;
