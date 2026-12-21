'use server';

/**
 * RAG Retriever — busca dados reais da API FastAPI para enriquecer o contexto
 * do LLM antes de invocar o modelo.
 *
 * Estratégia:
 *   1. Analisa a pergunta do usuário para detectar intenções (atletas, clubes, etc.)
 *   2. Faz fetch nos endpoints relevantes do backend
 *   3. Formata os dados como texto compacto para injeção no system prompt
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ─── Tipos mínimos para RAG ────────────────────────────────────────────────────

interface RawAthlete {
  id: number;
  name: string;
  position: string;
  age: number;
  club_id: number;
  goals?: number;
  assists?: number;
  saves?: number;
  goals_conceded?: number;
  yellow_cards?: number;
  red_cards?: number;
  body_fat?: number;
  muscle_mass?: number;
  hdl?: number;
  ldl?: number;
  total_cholesterol?: number;
  triglycerides?: number;
  is_goalkeeper?: boolean;
}

interface RawClub {
  id: number;
  name: string;
  initials: string;
  city: string;
  br_titles: number;
  training_center?: string;
}

// ─── Detecção de intenções ─────────────────────────────────────────────────────

function detectIntents(question: string): {
  needsAthletes: boolean;
  needsClubs: boolean;
  needsStatistics: boolean;
  needsHealth: boolean;
  positionFilter?: string;
  nameFilter?: string;
} {
  const q = question.toLowerCase();

  const athleteKeywords = ['atleta', 'jogador', 'goleiro', 'atacante', 'meia', 'defensor', 'lateral', 'zagueiro', 'elenco', 'plantel'];
  const clubKeywords = ['clube', 'time', 'equipe', 'clube', 'flamengo', 'palmeiras', 'corinthians', 'cidade', 'centro de treinamento'];
  const statKeywords = ['gol', 'assist', 'defesa', 'cartão', 'estatística', 'melhor', 'top', 'ranking', 'desempenho', 'performance'];
  const healthKeywords = ['saúde', 'gordura', 'músculo', 'colesterol', 'triglicerídeo', 'hdl', 'ldl', 'peso', 'altura', 'exame', 'lab'];

  const positions: Record<string, string> = {
    'goleiro': 'Goleiro',
    'atacante': 'Atacante',
    'meia': 'Meio-Campista',
    'zagueiro': 'Defensor',
    'lateral': 'Lateral',
    'defensor': 'Defensor',
  };
  let positionFilter: string | undefined;
  for (const [kw, pos] of Object.entries(positions)) {
    if (q.includes(kw)) { positionFilter = pos; break; }
  }

  return {
    needsAthletes: athleteKeywords.some((k) => q.includes(k)) || statKeywords.some((k) => q.includes(k)),
    needsClubs: clubKeywords.some((k) => q.includes(k)),
    needsStatistics: statKeywords.some((k) => q.includes(k)),
    needsHealth: healthKeywords.some((k) => q.includes(k)),
    positionFilter,
  };
}

// ─── Helpers de fetch ─────────────────────────────────────────────────────────

async function fetchJSON<T>(path: string, token?: string): Promise<T | null> {
  try {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_URL}${path}`, { headers, next: { revalidate: 30 } });
    if (!res.ok) return null;
    return res.json() as Promise<T>;
  } catch {
    return null;
  }
}

// ─── Formatadores de contexto ─────────────────────────────────────────────────

function formatAthletes(athletes: RawAthlete[], isGoalkeeper: boolean): string {
  if (!athletes.length) return '';
  const type = isGoalkeeper ? 'Goleiros' : 'Jogadores de Campo';
  const rows = athletes.slice(0, 20).map((a) => {
    const stats = isGoalkeeper
      ? `defesas=${a.saves ?? 0} gc=${a.goals_conceded ?? 0}`
      : `gols=${a.goals ?? 0} assist=${a.assists ?? 0}`;
    const health = (a.body_fat || a.hdl || a.ldl)
      ? ` | gordura=${a.body_fat ?? '?'}% hdl=${a.hdl ?? '?'} ldl=${a.ldl ?? '?'}`
      : '';
    return `  - ${a.name} (${a.position}, ${a.age}a, clubId=${a.club_id}) ${stats} CA=${a.yellow_cards ?? 0} CV=${a.red_cards ?? 0}${health}`;
  });
  return `### ${type} (${athletes.length} total, mostrando até 20)\n${rows.join('\n')}`;
}

function formatClubs(clubs: RawClub[]): string {
  if (!clubs.length) return '';
  const rows = clubs.slice(0, 15).map(
    (c) => `  - [${c.id}] ${c.name} (${c.initials}) — ${c.city}, ${c.br_titles} título(s) BR, CT: ${c.training_center ?? 'N/A'}`
  );
  return `### Clubes cadastrados (${clubs.length} total)\n${rows.join('\n')}`;
}

// ─── Retriever principal ──────────────────────────────────────────────────────

export interface RetrievedContext {
  /** Bloco de texto formatado para injetar no system prompt */
  contextBlock: string;
  /** Quantos documentos foram recuperados */
  docsRetrieved: number;
}

export async function retrieveContext(
  question: string,
  token?: string
): Promise<RetrievedContext> {
  const intents = detectIntents(question);
  const parts: string[] = [];
  let docsRetrieved = 0;

  const fetches: Promise<void>[] = [];

  if (intents.needsAthletes || intents.needsStatistics || intents.needsHealth) {
    // Busca field players
    fetches.push(
      fetchJSON<RawAthlete[]>(
        `/field_players/?limit=100${intents.positionFilter ? `&position=${encodeURIComponent(intents.positionFilter)}` : ''}`,
        token
      ).then((data) => {
        if (data?.length) {
          parts.push(formatAthletes(data, false));
          docsRetrieved += data.length;
        }
      })
    );
    // Busca goleiros (só se não filtrou por posição de linha)
    const noPositionOrGoalkeeper =
      !intents.positionFilter || intents.positionFilter === 'Goleiro';
    if (noPositionOrGoalkeeper) {
      fetches.push(
        fetchJSON<RawAthlete[]>('/goalkeepers/?limit=50', token).then((data) => {
          if (data?.length) {
            parts.push(formatAthletes(data, true));
            docsRetrieved += data.length;
          }
        })
      );
    }
  }

  if (intents.needsClubs) {
    fetches.push(
      fetchJSON<RawClub[]>('/clubs/?limit=50', token).then((data) => {
        if (data?.length) {
          parts.push(formatClubs(data));
          docsRetrieved += data.length;
        }
      })
    );
  }

  await Promise.all(fetches);

  const contextBlock =
    parts.length > 0
      ? `## DADOS REAIS DO SISTEMA (use estes dados para responder)\n\n${parts.join('\n\n')}`
      : '';

  return { contextBlock, docsRetrieved };
}
