export const REGISTER_CONSTANTS = {
  TITLE_BASIC: "Cadastro de Usuário",
  SUBTITLE_BASIC: "Crie sua conta gratuita para acessar o sistema",
  TITLE_PREMIUM: "Cadastro Premium",
  SUBTITLE_PREMIUM: "Ative seu acesso completo com 14 dias grátis",
  LOGO_SRC: "https://i.ibb.co/HTNLMqjX/cbf2.png",
  LOGO_ALT: "Logo CBF",
  
  LABEL_FULL_NAME: "Nome Completo",
  PLACEHOLDER_FULL_NAME: "Seu nome completo",
  
  LABEL_EMAIL: "E-mail",
  PLACEHOLDER_EMAIL: "seu@email.com",
  
  LABEL_PROFESSION: "Profissão",
  PLACEHOLDER_PROFESSION: "Selecione sua profissão",
  
  LABEL_PASSWORD: "Senha",
  PLACEHOLDER_PASSWORD: "Sua senha",
  
  BUTTON_SUBMIT: "Criar Conta",
  BUTTON_SUBMIT_PREMIUM: "Criar Conta Premium",
  FOOTER_TEXT: "Já tem uma conta?",
  FOOTER_LINK_TEXT: "Faça login",
  COPYRIGHT_TEXT: "Confederação Brasileira de Futebol © 2026 Todos os direitos reservados",
  
  ERROR_GENERIC: "Erro ao registrar. Por favor, tente novamente.",
  
  PLANS: {
    FREE: {
      id: 'basic' as const,
      name: 'Conta Básica',
      badge: 'Acesso Gratuito',
      price: 'R$ 0',
      period: '/ para sempre',
      description: 'Ideal para começar a gerenciar clubes e acompanhar a tabela do Brasileirão.',
      features: [
        'Até 5 clubes cadastrados',
        'Classificação do Brasileirão (2025–2027)',
        'Relatórios básicos de atletas',
        'Suporte via e-mail',
      ],
      cta: 'Começar Grátis',
      trialDays: 0,
    },
    PREMIUM_TRIAL: {
      id: 'premium' as const,
      name: 'Conta Premium',
      badge: 'Recomendado · 14 dias grátis',
      price: '14 dias',
      period: 'grátis para testar',
      description: 'Acesso total com sincronização ESPN, IA nutricional e relatórios avançados.',
      features: [
        'Clubes e atletas ilimitados + Sync ESPN',
        'IA de Nutrição e planos personalizados',
        'Relatórios avançados e comparativos',
        'Gestão de CTs e agendamentos',
        'Suporte prioritário',
      ],
      cta: 'Iniciar Teste Premium',
      trialDays: 14,
    },
  },
} as const;

export const PROFESSIONS = [
  "Nutricionista",
  "Analista de Dados",
  "Psicólogo",
  "Técnico",
  "Analista de Estratégia",
  "Analista de Empenho",
  "Diretor de Futebol",
  "Presidente"
] as const;
