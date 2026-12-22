'use client';

import React, { useState } from 'react';
import styles from './StatisticsCards.module.css';

interface AthleteAvatarProps {
  name: string;
  photoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
  'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
  'linear-gradient(135deg, #d97706 0%, #dc2626 100%)',
  'linear-gradient(135deg, #0d9488 0%, #10b981 100%)',
  'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
];

function getInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getGradientForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export const AthleteAvatar: React.FC<AthleteAvatarProps> = ({
  name,
  photoUrl,
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(photoUrl && !imgError);
  const sizeClass =
    size === 'sm'
      ? styles.avatarRingSm
      : size === 'lg'
        ? styles.avatarRingLg
        : styles.avatarRing;

  return (
    <div
      className={sizeClass}
      style={showImage ? undefined : { background: getGradientForName(name) }}
      title={name}
    >
      {showImage ? (
        <img
          src={photoUrl!}
          alt={name}
          className={styles.avatarImg}
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className={styles.avatarInitials}>{getInitials(name)}</span>
      )}
    </div>
  );
};
