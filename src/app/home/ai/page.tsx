'use client';

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Send,
  Loader2,
  Sparkles,
  X,
  Zap,
  Brain,
  BarChart3,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';
import { useAIAssistant, AIMessage } from '@/hooks/useAIAssistant';

// ─── Capability Cards ──────────────────────────────────────────────────────────

const CAPABILITIES = [
  {
    icon: <Users className="w-5 h-5" />,
    title: 'Análise de Atletas',
    desc: 'Perfil físico, estatísticas e risco de lesão',
    color: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
    suggestion: 'Analise o desempenho médio dos atacantes cadastrados',
  },
  {
    icon: <Brain className="w-5 h-5" />,
    title: 'Estratégia de Treino',
    desc: 'Planos personalizados por posição',
    color: 'from-purple-500/20 to-purple-600/10 border-purple-500/30',
    suggestion: 'Crie uma rotina de treino para goleiros focada em reflexos',
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    title: 'Relatórios Gerenciais',
    desc: 'Resumos e insights do dashboard',
    color: 'from-green-500/20 to-green-600/10 border-green-500/30',
    suggestion: 'Gere um resumo executivo do estado atual do sistema CBF Manager',
  },
  {
    icon: <Zap className="w-5 h-5" />,
    title: 'Decisões Rápidas',
    desc: 'Recomendações baseadas em dados',
    color: 'from-amber-500/20 to-amber-600/10 border-amber-500/30',
    suggestion: 'Quais fatores devo considerar ao escalar um atleta lesionado?',
  },
];

// ─── Message Bubble ────────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: AIMessage }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div
        className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-lg ${
          isUser
            ? 'bg-accent text-white'
            : 'bg-gradient-to-br from-primary to-accent text-white'
        }`}
      >
        {isUser ? 'U' : <Sparkles className="w-4 h-4" />}
      </div>
      <div
        className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-md ${
          isUser
            ? 'bg-accent text-white rounded-tr-sm'
            : 'bg-white/10 backdrop-blur-sm border border-white/15 text-white rounded-tl-sm'
        }`}
      >
        {isUser ? (
          <p>{msg.content}</p>
        ) : (
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
              strong: ({ children }) => (
                <strong className="font-semibold text-primary">{children}</strong>
              ),
              ul: ({ children }) => (
                <ul className="list-disc list-inside space-y-1 my-1.5">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal list-inside space-y-1 my-1.5">{children}</ol>
              ),
              li: ({ children }) => <li className="text-white/90">{children}</li>,
              code: ({ children }) => (
                <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>
              ),
              h3: ({ children }) => (
                <h3 className="font-bold text-white mt-2 mb-1">{children}</h3>
              ),
            }}
          >
            {msg.content}
          </ReactMarkdown>
        )}
        <span className="block text-[10px] opacity-35 mt-1.5 text-right">
          {msg.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function AIAssistantPage() {
  const { messages, input, isLoading, setInput, sendMessage, clearChat } = useAIAssistant();
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  };

  const hasConversation = messages.length > 1;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto w-full gap-0">

      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-primary to-accent shadow-lg">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Assistente de IA</h1>
            <p className="text-sm text-white/50">Powered by Mistral AI · LangChain</p>
          </div>
        </div>
        {hasConversation && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            className="text-white/40 hover:text-white/80 hover:bg-white/10 gap-1.5 text-xs"
          >
            <X className="w-3.5 h-3.5" />
            Limpar conversa
          </Button>
        )}
      </motion.div>

      {/* ── Capability Cards (only when empty) ── */}
      <AnimatePresence>
        {!hasConversation && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
          >
            {CAPABILITIES.map((cap) => (
              <button
                key={cap.title}
                onClick={() => handleSuggestion(cap.suggestion)}
                className={`group text-left p-3.5 rounded-xl border bg-gradient-to-br ${cap.color} backdrop-blur-sm transition-all hover:scale-[1.03] hover:shadow-lg`}
              >
                <div className="text-white/70 group-hover:text-white mb-2 transition-colors">
                  {cap.icon}
                </div>
                <p className="text-sm font-semibold text-white leading-tight mb-0.5">
                  {cap.title}
                </p>
                <p className="text-[11px] text-white/50 leading-tight">{cap.desc}</p>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chat Area ── */}
      <div
        className="flex-1 flex flex-col rounded-2xl border border-white/12 overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(180deg, rgba(16, 26, 36, 0.58) 0%, rgba(11, 19, 27, 0.68) 100%)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        {/* Messages */}
        <ScrollArea className="flex-1 px-5 py-5">
          <div ref={scrollRef} className="flex flex-col gap-4">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3 items-center"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white/10 border border-white/15 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-2 items-center">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-2 h-2 rounded-full bg-white/60"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.18 }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>

        {/* Divider */}
        <div className="border-t border-white/10" />

        {/* Input Bar */}
        <div className="px-4 py-3 flex gap-3 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte sobre atletas, clubes, treinos ou estatísticas… (Enter para enviar)"
            rows={1}
            disabled={isLoading}
            className="resize-none min-h-[40px] max-h-[140px] flex-1 text-sm text-white bg-white/8 border-white/20 placeholder:text-white/30 focus-visible:ring-primary/50 rounded-xl"
          />
          <Button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            size="icon"
            className="h-10 w-10 flex-shrink-0 rounded-xl shadow-lg transition-all"
            style={{
              background:
                input.trim() && !isLoading
                  ? 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)'
                  : undefined,
            }}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
