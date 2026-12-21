'use client';

import React, {
  createContext,
  useState,
  useContext,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { chatWithAssistantAction, ChatMessage } from '@/app/chat-actions';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIContextType {
  /** Se o painel flutuante está aberto */
  isOpen: boolean;
  /** Histórico completo da conversa (compartilhado entre painel e página /home/ai) */
  messages: AIMessage[];
  /** Texto atual no input */
  input: string;
  /** Se está aguardando resposta do LLM */
  isLoading: boolean;
  setInput: (value: string) => void;
  sendMessage: () => Promise<void>;
  togglePanel: () => void;
  clearChat: () => void;
}

// ─── Welcome message ──────────────────────────────────────────────────────────

const makeWelcome = (): AIMessage => ({
  id: 'welcome-' + Date.now(),
  role: 'assistant',
  content:
    'Olá! Sou o **Assistente CBF Manager** powered by Mistral AI. Posso ajudá-lo a analisar atletas, clubes, treinos e estatísticas. Como posso ajudar?',
  timestamp: new Date(),
});

// ─── Context ──────────────────────────────────────────────────────────────────

const AIContext = createContext<AIContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function AIProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AIMessage[]>([makeWelcome()]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const togglePanel = useCallback(() => setIsOpen((prev) => !prev), []);

  const clearChat = useCallback(() => {
    setMessages([makeWelcome()]);
  }, []);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: AIMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Build history for the LLM (skip the welcome messages)
    const history: ChatMessage[] = messages
      .filter((m) => !m.id.startsWith('welcome-'))
      .map((m) => ({ role: m.role, content: m.content }));
    history.push({ role: 'user', content: text });

    const result = await chatWithAssistantAction(history);

    const assistantMsg: AIMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: result.success ? result.reply : `❌ ${result.error}`,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsLoading(false);
  }, [input, isLoading, messages]);

  const value = useMemo(
    () => ({ isOpen, messages, input, isLoading, setInput, sendMessage, togglePanel, clearChat }),
    [isOpen, messages, input, isLoading, setInput, sendMessage, togglePanel, clearChat],
  );

  return <AIContext.Provider value={value}>{children}</AIContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAIContext(): AIContextType {
  const ctx = useContext(AIContext);
  if (!ctx) {
    throw new Error('useAIContext must be used inside <AIProvider>');
  }
  return ctx;
}
