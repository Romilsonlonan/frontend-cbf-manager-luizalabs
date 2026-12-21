'use client';

/**
 * @deprecated Use `useAIContext` from `@/context/AIContext` diretamente.
 * Este hook é mantido para compatibilidade retroativa e delega para o AIContext.
 */
export { useAIContext as useAIAssistant } from '@/context/AIContext';
export type { AIMessage } from '@/context/AIContext';
