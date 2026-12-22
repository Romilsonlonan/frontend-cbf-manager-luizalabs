'use client';

import React, { useState } from 'react';
import { resolveClubImageUrl } from '@/lib/api';

interface TeamLogoProps {
  teamName: string;
  logoUrl?: string | null;
  className?: string;
}

export const TeamLogo = ({ teamName, logoUrl, className }: TeamLogoProps) => {
  const [imgError, setImgError] = useState(false);
  const resolvedUrl = resolveClubImageUrl(logoUrl);

  const getInitials = (name: string) =>
    (name || '')
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

  if (resolvedUrl && !imgError) {
    return (
      <img
        src={resolvedUrl}
        alt={`Escudo ${teamName}`}
        className={`object-contain shrink-0 ${className || 'h-6 w-6'}`}
        loading="lazy"
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-white/10 border border-white/15 text-slate-200 font-bold shrink-0 ${className || ''}`}
      style={{ width: '24px', height: '24px', fontSize: '11px' }}
    >
      {getInitials(teamName)}
    </div>
  );
};
