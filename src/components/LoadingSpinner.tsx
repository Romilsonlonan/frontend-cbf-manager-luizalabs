'use client';

import Image from 'next/image';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  className?: string;
}

export function LoadingSpinner({ className }: LoadingSpinnerProps) {
  return (
    <div className={cn("flex items-center gap-3 p-2 rounded-lg bg-transparent shadow-none", className)}>
      <Image
        src="/bola.png"
        alt="Loading Spinner"
        width={44}
        height={44}
        loading="eager"
        unoptimized
        className="h-11 w-11 shrink-0 animate-spin object-contain"
      />
      <p className="text-sm font-medium text-white">Aguarde ...</p>
    </div>
  );
}
