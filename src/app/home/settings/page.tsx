'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLoading } from '@/context/LoadingContext';
import { useTheme, type Theme } from '@/context/ThemeContext';
import { useRouter } from 'next/navigation';
import { updateUserProfile, changePassword, deleteAccount, uploadProfileImage } from '@/lib/api';
import {
  UserSettingsPage,
  ProfileSettingsSection,
  ChangePasswordSection,
  ThemeCustomizationSection,
  DeleteAccountSection,
  UserSettingsHeader,
  UserSettingsLoading,
} from '@/components/settings/user-settings';
import SubscriptionSettingsSection from '@/components/settings/user-settings/SubscriptionSettingsSection';
import { USER_SETTINGS_STRINGS } from '@/constants/settings.constants';

/**
 * UserSettings (Container Component)
 * 
 * Responsibilities:
 * - State management (user, profile, password, theme)
 * - API interaction (update profile, change password, delete account, upload image)
 * - Orchestrating presentation components
 */
export default function UserSettings() {
  const { user, logout, updateUser } = useAuth();
  const { startLoading, stopLoading, isLoading } = useLoading();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState(user?.email || '');
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState(user?.profile_image_url || 'https://placehold.co/400x400/png');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setName(user.name || '');
      setProfileImageUrl(user.profile_image_url || 'https://placehold.co/400x400/png');
    }
  }, [user]);

  const handleProfileUpdate = async (newName: string, newEmail: string) => {
    setMessage('');
    setError('');
    startLoading();
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('Token de autenticação não encontrado.');
      if (!user) throw new Error('Informações do usuário não disponíveis.');

      const updatedUser = await updateUserProfile(token, user.id, { name: newName, email: newEmail }, startLoading, stopLoading);
      updateUser(updatedUser);
      setMessage('Perfil atualizado com sucesso!');
    } catch (err: any) {
      setError(err.message || 'Falha ao atualizar perfil.');
    } finally {
      stopLoading();
    }
  };

  const handleChangePassword = async (oldPass: string, newPass: string) => {
    setMessage('');
    setError('');
    startLoading();
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error(USER_SETTINGS_STRINGS.ERROR_NO_TOKEN);

      await changePassword(token, oldPass, newPass, startLoading, stopLoading);
      setMessage(USER_SETTINGS_STRINGS.SUCCESS_PASSWORD_CHANGE);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setError(err.message || USER_SETTINGS_STRINGS.ERROR_PASSWORD_CHANGE);
    } finally {
      stopLoading();
    }
  };

  const handleDeleteAccount = async () => {
    // A confirmação agora é tratada dentro do componente DeleteAccountSection
    setMessage('');
    setError('');
    setDeleteError(null);
    startLoading();
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error(USER_SETTINGS_STRINGS.ERROR_NO_TOKEN);

      await deleteAccount(token, startLoading, stopLoading);
      logout();
      setMessage(USER_SETTINGS_STRINGS.SUCCESS_ACCOUNT_DELETE);
    } catch (err: any) {
      const errorMessage = err.message || USER_SETTINGS_STRINGS.ERROR_ACCOUNT_DELETE;
      setDeleteError(errorMessage);
      setError(errorMessage);
    } finally {
      stopLoading();
    }
  };

  const handleProfileImageChange = (newImage: string) => {
    // This function will be called by ProfileImageSection when a new image is selected/uploaded
    // For now, we'll just update the preview URL. Actual upload logic is in handleProfileImageUpload.
    setProfileImageUrl(newImage);
  };

  const handleProfileImageUpload = async (file: File) => {
    setMessage('');
    setError('');
    if (!file) {
      setError(USER_SETTINGS_STRINGS.ERROR_NO_FILE);
      return;
    }
    startLoading();
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error(USER_SETTINGS_STRINGS.ERROR_NO_TOKEN);
      if (!user) throw new Error(USER_SETTINGS_STRINGS.ERROR_NO_USER);

      const formData = new FormData();
      formData.append('file', file);

      const updatedUser = await uploadProfileImage(token, formData, startLoading, stopLoading);
      updateUser({ profile_image_url: updatedUser.profile_image_url });
      setProfileImageUrl(updatedUser.profile_image_url);
      setMessage(USER_SETTINGS_STRINGS.SUCCESS_PHOTO_UPDATE);
      setProfileImage(null); // Clear the selected file after upload
    } catch (err: any) {
      if (err.message?.includes('Could not validate credentials') || err.message?.includes('Token inválido')) {
        setError(USER_SETTINGS_STRINGS.ERROR_SESSION_EXPIRED);
        setTimeout(() => {
          logout();
          router.push('/login');
        }, 3000);
      } else {
        setError(err.message || USER_SETTINGS_STRINGS.ERROR_PHOTO_UPDATE);
      }
    } finally {
      stopLoading();
    }
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
  };

  if (!user) {
    return <UserSettingsLoading />;
  }

  return (
    <UserSettingsPage>
      <UserSettingsHeader message={message} error={error} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <ProfileSettingsSection
            currentImage={profileImageUrl}
            onImageChange={handleProfileImageUpload}
            currentName={name}
            currentEmail={email}
            currentRole={user.profession || 'Administrador do Sistema'}
            onSave={handleProfileUpdate}
            isLoading={isLoading}
          />

          <ChangePasswordSection
            onChangePassword={handleChangePassword}
          />
        </div>

        <div className="flex flex-col gap-6">
          <SubscriptionSettingsSection />

          <ThemeCustomizationSection
            currentTheme={theme}
            onThemeChange={handleThemeChange}
          />

          <DeleteAccountSection
            onDeleteAccount={handleDeleteAccount}
            isLoading={isLoading}
            error={deleteError}
          />
        </div>
      </div>
    </UserSettingsPage>
  );
}
