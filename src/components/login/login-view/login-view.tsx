'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Trophy,
  Ticket,
  ShoppingBag,
  Instagram,
  Twitter,
  Youtube,
  Menu,
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { GifTransparent } from './gif-transparent';

interface LoginViewProps {
  email: string;
  senha: string;
  carregando: boolean;
  erro: string;
  mostrarSenha: boolean;
  onEmailChange: (value: string) => void;
  onSenhaChange: (value: string) => void;
  onToggleMostrarSenha: () => void;
  onSubmit: (e: React.FormEvent) => void;
  forgotEmail: string;
  forgotLoading: boolean;
  forgotMessage: string;
  forgotError: string;
  onForgotEmailChange: (value: string) => void;
  onForgotSubmit: () => void;
}

const FEATURE_CARDS = [
  {
    icon: <Calendar className="w-6 h-6 text-emerald-400" />,
    title: 'Gestão de Clubes',
    desc: 'Cadastre e gerencie clubes, elencos e centros de treinamento com total controle.',
    link: 'Gerenciar clubes',
  },
  {
    icon: <Trophy className="w-6 h-6 text-emerald-400" />,
    title: 'Estatísticas',
    desc: 'Acompanhe rankings de artilheiros, assistências e cartões em tempo real.',
    link: 'Ver estatísticas',
  },
  {
    icon: <Ticket className="w-6 h-6 text-emerald-400" />,
    title: 'Centro de Saúde',
    desc: 'Monitore gordura corporal, colesterol, triglicerídeos e muito mais.',
    link: 'Acessar saúde',
  },
  {
    icon: <ShoppingBag className="w-6 h-6 text-emerald-400" />,
    title: 'IA Nutricional',
    desc: 'Planos alimentares personalizados para cada atleta com inteligência artificial.',
    link: 'Usar IA',
  },
];

export function LoginView({
  email,
  senha,
  carregando,
  erro,
  mostrarSenha,
  onEmailChange,
  onSenhaChange,
  onToggleMostrarSenha,
  onSubmit,
  forgotEmail,
  forgotLoading,
  forgotMessage,
  forgotError,
  onForgotEmailChange,
  onForgotSubmit,
}: LoginViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const openLoginModal = () => {
    setForgotMode(false);
    setMobileMenuOpen(false);
    setLoginModalOpen(true);
  };

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{
        backgroundImage: "url('https://i.ibb.co/GKC8d1Q/campo.webp')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        // sem backgroundAttachment: fixed — quebra em iOS Safari
      }}
    >
      {/* Overlay — position fixed para cobrir toda a tela inclusive ao rolar */}
      <div className="fixed inset-0 bg-black/65 pointer-events-none z-0" />

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 md:px-12 py-3 border-b border-white/10 bg-black/50 backdrop-blur-md">

        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Image src="/cbf2.png" alt="CBF Manager" width={32} height={32} className="rounded-full" />
          <span className="text-white font-bold text-base sm:text-lg tracking-wide">
            <span className="text-white">CBF</span>
            <span className="text-emerald-400">Manager</span>
          </span>
        </div>

        {/* Nav desktop */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-white/80">
          <a href="#features" className="hover:text-emerald-400 transition-colors">Funcionalidades</a>
          <button
            type="button"
            onClick={openLoginModal}
            className="hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Entrar
          </button>
          <Link href="/register" className="hover:text-emerald-400 transition-colors">Cadastre-se</Link>
        </nav>

        {/* Botão CTA desktop */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={openLoginModal}
            className="flex items-center gap-1.5 border border-emerald-400/50 hover:border-emerald-400 text-emerald-300 hover:text-white font-semibold text-sm px-4 py-2 rounded-full transition-all"
          >
            <LogIn className="w-4 h-4" />
            Entrar
          </button>
          <Link
            href="/register"
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-black font-semibold text-sm px-4 py-2 rounded-full transition-all"
          >
            <span>⚽</span>
            Começar agora
          </Link>
        </div>

        {/* Botões mobile: Entrar + hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            className="text-emerald-400 font-semibold text-sm px-3 py-1.5 border border-emerald-400/50 rounded-full"
            onClick={openLoginModal}
          >
            Entrar
          </button>
          <button
            aria-label="Abrir menu"
            className="p-1.5 text-white/80 hover:text-white"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Menu mobile dropdown */}
      {mobileMenuOpen && (
        <div className="sticky top-[57px] z-20 md:hidden bg-black/90 backdrop-blur-md border-b border-white/10 px-4 py-4 flex flex-col gap-3">
          <a href="#features" className="text-white/80 text-sm py-2 border-b border-white/10" onClick={() => setMobileMenuOpen(false)}>
            Funcionalidades
          </a>
          <button
            type="button"
            className="text-left text-white/80 text-sm py-2 border-b border-white/10"
            onClick={openLoginModal}
          >
            Entrar
          </button>
          <Link href="/register" className="text-white/80 text-sm py-2" onClick={() => setMobileMenuOpen(false)}>
            Cadastre-se
          </Link>
          <Link
            href="/register"
            className="mt-1 flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm px-4 py-2.5 rounded-full transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span>⚽</span> Começar agora
          </Link>
        </div>
      )}

      {/* ── Hero ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-4 sm:px-6 pt-8 sm:pt-12 pb-8 sm:pb-10 text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/90 text-[11px] sm:text-xs font-medium px-3 sm:px-4 py-1.5 rounded-full mb-8 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block flex-shrink-0 animate-pulse" />
          <span>Temporada Oficial 2026 · Sistema Oficial da CBF</span>
        </div>

        {/* Título em duas linhas */}
        <div className="mb-4 px-2">
          {/* linha 1 */}
          <p className="text-white/70 text-lg sm:text-xl md:text-2xl font-light tracking-[0.18em] uppercase mb-1">
            Seja bem-vindo ao
          </p>
          {/* linha 2 — destaque principal */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-none tracking-tight"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #34d399 45%, #059669 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 24px rgba(52,211,153,0.35))',
              }}>
            CBF Manager
          </h1>
          {/* linha decorativa */}
          <div className="flex items-center justify-center gap-3 mt-3">
            <div className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-emerald-400/60" />
            <span className="text-emerald-400/80 text-xs tracking-widest uppercase">⚽ Futebol &amp; Tecnologia</span>
            <div className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-emerald-400/60" />
          </div>
        </div>

        {/* Subtítulo */}
        <p className="text-white/55 text-sm sm:text-base max-w-md mb-8 sm:mb-10 leading-relaxed px-2">
          Clubes, atletas, estatísticas e painel de gerenciamento.
        </p>

        {/* ── Cards de funcionalidades ── */}
        <div
          id="features"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full max-w-5xl mb-8 sm:mb-12 text-left"
        >
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-white/10 border border-white/15 rounded-xl p-3.5 sm:p-5 backdrop-blur-sm hover:bg-white/15 hover:border-emerald-400/40 active:scale-[0.98] transition-all group"
            >
              <div className="mb-2.5">{card.icon}</div>
              <h3 className="text-white font-semibold text-xs sm:text-sm mb-1">{card.title}</h3>
              <p className="text-white/60 text-[11px] sm:text-xs leading-relaxed mb-2.5 hidden sm:block">{card.desc}</p>
              <span className="text-emerald-400 text-[11px] sm:text-xs font-medium group-hover:underline cursor-pointer">
                {card.link} →
              </span>
            </div>
          ))}
        </div>

        {/* ── GIF + CTA ── */}
        <div id="login" className="flex flex-col items-center gap-6">

          {/* ── TV Frame ── */}
          <div style={{
            position: 'relative',
            display: 'inline-block',
            /* corpo da TV */
            background: 'linear-gradient(145deg, #2a2a2a, #1a1a1a)',
            borderRadius: '24px',
            padding: '14px 14px 36px 14px',
            boxShadow: '0 0 0 3px #111, 0 0 0 6px #3a3a3a, 0 20px 50px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}>

            {/* Tela com reflexo e scanlines */}
            <div style={{
              position: 'relative',
              background: '#000',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8), 0 0 12px rgba(52,211,153,0.15)',
              border: '2px solid #111',
            }}>

              {/* Scanlines overlay */}
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0.18) 4px)',
                pointerEvents: 'none',
                zIndex: 2,
              }} />

              {/* Reflexo de tela */}
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: '35%',
                background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%)',
                borderRadius: '8px 8px 0 0',
                pointerEvents: 'none',
                zIndex: 3,
              }} />

              {/* GIF */}
              <GifTransparent
                src="https://www.image2url.com/r2/default/gifs/1790744660504-dc59d079-fd68-48f7-a00c-d935b500b848.gif"
                alt="Personagem chutando a bola"
                className="w-56 sm:w-72 h-auto block"
                threshold={230}
              />
            </div>

            {/* Base da TV — detalhes */}
            <div style={{
              position: 'absolute',
              bottom: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              {/* LED verde */}
              <div style={{
                width: '7px', height: '7px',
                borderRadius: '50%',
                background: '#34d399',
                boxShadow: '0 0 6px #34d399, 0 0 12px #34d399',
              }} />
              {/* Marca */}
              <span style={{
                color: 'rgba(255,255,255,0.25)',
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '3px',
                textTransform: 'uppercase',
              }}>CBF·TV</span>
              {/* Botão power */}
              <div style={{
                width: '10px', height: '10px',
                borderRadius: '50%',
                border: '1.5px solid rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }} />
              </div>
            </div>

            {/* Pé da TV */}
            <div style={{
              position: 'absolute',
              bottom: '-14px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '50%',
              height: '14px',
              background: 'linear-gradient(180deg, #222, #111)',
              borderRadius: '0 0 8px 8px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
            }} />
          </div>

          <button
            type="button"
            onClick={openLoginModal}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-110 text-white font-semibold px-7 py-3 shadow-lg shadow-emerald-500/30 transition-all"
          >
            <LogIn className="w-4 h-4" />
            Entrar na minha conta
          </button>

        </div>
      </main>

      {/* ── Modal de Login / Recuperar Senha ── */}
      <Dialog open={loginModalOpen} onOpenChange={setLoginModalOpen}>
        <DialogContent className="sm:max-w-[420px] rounded-2xl border border-emerald-400/30 bg-[#0e1821]/95 text-slate-100 backdrop-blur-xl shadow-2xl p-6">
          <DialogHeader className="items-center text-center">
            <div className="mb-2 flex justify-center">
              <Image
                src="/cbf2.png"
                alt="Logo CBF"
                width={64}
                height={64}
                className="object-contain drop-shadow-[0_6px_16px_rgba(16,185,129,0.3)]"
              />
            </div>
            <DialogTitle className="text-2xl font-bold text-white">
              {forgotMode ? 'Recuperar Senha' : 'Entrar no CBF Manager'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-sm">
              {forgotMode
                ? 'Informe seu e-mail para receber o link de redefinição.'
                : 'Acesse sua conta com e-mail e senha.'}
            </DialogDescription>
          </DialogHeader>

          {forgotMode ? (
            <div className="mt-2 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="forgot-email" className="text-xs font-medium text-slate-300">
                  E-mail cadastrado
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    id="forgot-email"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => onForgotEmailChange(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70"
                    required
                  />
                </div>
              </div>

              {forgotError && (
                <div className="rounded-lg bg-red-500/15 border border-red-400/40 px-3 py-2 text-xs text-red-300 text-center">
                  {forgotError}
                </div>
              )}
              {forgotMessage && (
                <div className="rounded-lg bg-emerald-500/15 border border-emerald-400/40 px-3 py-2 text-xs text-emerald-300 text-center">
                  {forgotMessage}
                </div>
              )}

              <button
                type="button"
                onClick={onForgotSubmit}
                disabled={forgotLoading || !forgotEmail}
                className="w-full h-11 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              >
                {forgotLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {forgotLoading ? 'Enviando...' : 'Enviar instruções'}
              </button>

              <button
                type="button"
                onClick={() => setForgotMode(false)}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar para o login
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-2 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-medium text-slate-300">
                  E-mail
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-xs font-medium text-slate-300">
                    Senha
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onForgotEmailChange(email);
                      setForgotMode(true);
                    }}
                    className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2"
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    id="login-password"
                    name="password"
                    type={mostrarSenha ? 'text' : 'password'}
                    value={senha}
                    onChange={(e) => onSenhaChange(e.target.value)}
                    placeholder="Sua senha"
                    className="w-full h-11 pl-10 pr-10 rounded-lg bg-white/[0.06] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70"
                    required
                  />
                  <button
                    type="button"
                    onClick={onToggleMostrarSenha}
                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-2.5 p-1.5 text-slate-400 hover:text-white"
                  >
                    {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {erro && (
                <div className="rounded-lg bg-red-500/15 border border-red-400/40 px-3 py-2 text-xs text-red-300 text-center">
                  {erro}
                </div>
              )}

              <button
                type="submit"
                disabled={carregando}
                className="w-full h-11 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all"
              >
                {carregando ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  <>
                    Entrar
                    <LogIn className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400 pt-1">
                Não tem uma conta?{' '}
                <Link
                  href="/register"
                  onClick={() => setLoginModalOpen(false)}
                  className="text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2"
                >
                  Cadastre-se
                </Link>
              </p>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/10 bg-black/60 backdrop-blur-sm px-4 sm:px-6 md:px-12 py-8 sm:py-10">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">

          {/* Brand — full width no mobile */}
          <div className="col-span-2 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-2.5">
              <Image src="/cbf2.png" alt="CBF Manager" width={24} height={24} className="rounded-full" />
              <span className="text-white font-bold text-sm">
                <span className="text-white">CBF</span>
                <span className="text-emerald-400">Manager</span>
              </span>
            </div>
            <p className="text-white/50 text-xs leading-relaxed max-w-xs">
              O sistema definitivo para gestão de clubes, atletas e dados esportivos da CBF.
            </p>
          </div>

          {/* Links úteis */}
          <div>
            <p className="text-white/80 font-semibold text-[11px] uppercase tracking-widest mb-2.5">Links Úteis</p>
            <ul className="space-y-1.5 text-white/50 text-xs">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacidade</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Termos de Uso</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Central de Ajuda</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Trabalhe Conosco</a></li>
            </ul>
          </div>

          {/* Módulos */}
          <div>
            <p className="text-white/80 font-semibold text-[11px] uppercase tracking-widest mb-2.5">Módulos</p>
            <ul className="space-y-1.5 text-white/50 text-xs">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Gestão de Atletas</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Clubes & Elencos</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">IA Nutricional</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Estatísticas ESPN</a></li>
            </ul>
          </div>

          {/* Redes sociais — full width no mobile */}
          <div className="col-span-2 sm:col-span-2 md:col-span-1">
            <p className="text-white/80 font-semibold text-[11px] uppercase tracking-widest mb-2.5">Redes Sociais</p>
            <div className="flex gap-2.5 mb-2.5">
              <a href="#" aria-label="Instagram" className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/60 hover:border-emerald-400 hover:text-emerald-400 transition-colors">
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a href="#" aria-label="Twitter" className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/60 hover:border-emerald-400 hover:text-emerald-400 transition-colors">
                <Twitter className="w-3.5 h-3.5" />
              </a>
              <a href="#" aria-label="YouTube" className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/60 hover:border-emerald-400 hover:text-emerald-400 transition-colors">
                <Youtube className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-white/40 text-xs">Inscreva-se para novidades em tempo real.</p>
          </div>
        </div>

        <div className="max-w-5xl mx-auto border-t border-white/10 mt-6 sm:mt-8 pt-4 sm:pt-5 text-center text-white/30 text-[11px]">
          © 2026 CBFManager. Todos os direitos reservados. Desenvolvido com paixão pelo esporte.
        </div>
      </footer>
    </div>
  );
}
