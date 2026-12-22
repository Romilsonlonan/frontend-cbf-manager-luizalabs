import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, Camera, Check, Mail, Upload, User, X } from 'lucide-react';
import styles from './ProfileSettingsSection.module.css';

interface ProfileSettingsSectionProps {
    currentImage: string;
    onImageChange: (file: File) => Promise<void>;
    currentName: string;
    currentEmail: string;
    currentRole?: string;
    onSave: (name: string, email: string) => void;
    isLoading: boolean;
}

const ProfileSettingsSection: React.FC<ProfileSettingsSectionProps> = ({
    currentImage,
    onImageChange,
    currentName,
    currentEmail,
    currentRole = 'Administrador do Sistema',
    onSave,
    isLoading,
}) => {
    const [name, setName] = useState(currentName);
    const [email, setEmail] = useState(currentEmail);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState(currentImage);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => setName(currentName), [currentName]);
    useEffect(() => setEmail(currentEmail), [currentEmail]);
    useEffect(() => {
        if (!selectedFile) setPreviewUrl(currentImage);
    }, [currentImage, selectedFile]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleUploadPhoto = async () => {
        if (!selectedFile) return;
        await onImageChange(selectedFile);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleCancelPhoto = () => {
        setSelectedFile(null);
        setPreviewUrl(currentImage);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(name, email);
    };

    return (
        <div className={styles.section}>
            <div className={styles.sectionHeader}>
                <div className={styles.iconBox}>
                    <User className={styles.icon} />
                </div>
                <div className={styles.headerText}>
                    <h2 className={styles.title}>Perfil do Usuário</h2>
                    <p className={styles.subtitle}>Informações pessoais de acesso</p>
                </div>
            </div>

            <div className={styles.photoRow}>
                <img src={previewUrl} alt="Foto de perfil" className={styles.profileImage} />
                <div className={styles.photoInfo}>
                    <div className={styles.photoActions}>
                        <input
                            ref={fileInputRef}
                            id="profile-image"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className={styles.photoInput}
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className={styles.photoButton}
                            disabled={isLoading}
                        >
                            <Camera className="h-3.5 w-3.5" />
                            Alterar Foto
                        </button>
                        {selectedFile && (
                            <>
                                <button
                                    type="button"
                                    onClick={handleUploadPhoto}
                                    className={styles.photoButtonPrimary}
                                    disabled={isLoading}
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    {isLoading ? 'Enviando...' : 'Salvar Foto'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancelPhoto}
                                    className={styles.photoButton}
                                    disabled={isLoading}
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Cancelar
                                </button>
                            </>
                        )}
                    </div>
                    <span className={styles.photoHint}>
                        {selectedFile ? selectedFile.name : 'PNG, JPG ou WEBP até 5MB'}
                    </span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label htmlFor="name" className={styles.label}>Nome Completo</label>
                    <div className={styles.inputWrapper}>
                        <User className={styles.inputIcon} />
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.label}>E-mail de Contato</label>
                    <div className={styles.inputWrapper}>
                        <Mail className={styles.inputIcon} />
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="role" className={styles.label}>Cargo / Função</label>
                    <div className={styles.inputWrapper}>
                        <Briefcase className={styles.inputIcon} />
                        <input
                            type="text"
                            id="role"
                            value={currentRole}
                            readOnly
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.actions}>
                    <button type="submit" className={styles.saveButton}>
                        <Check className="h-4 w-4" />
                        Salvar Alterações
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProfileSettingsSection;
