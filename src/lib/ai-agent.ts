'use server';

/**
 * AI Agent — LangChain ReAct agent com tools que chamam a API FastAPI.
 *
 * O agente decide quais ferramentas usar com base na pergunta do usuário,
 * executa as chamadas e usa os resultados para construir a resposta final.
 *
 * Tools disponíveis:
 *   - search_athletes   — busca jogadores de campo por nome/posição/clube
 *   - search_goalkeepers — busca goleiros
 *   - get_clubs         — lista clubes cadastrados
 *   - get_top_scorers   — ranking de artilheiros
 *   - get_top_statistic — ranking por qualquer estatística
 *   - get_club_details  — dados completos de um clube por ID
 */

import { ChatMistralAI } from '@langchain/mistralai';
import { tool } from '@langchain/core/tools';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { HumanMessage } from '@langchain/core/messages';
import { z } from 'zod';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ─── Helper HTTP ──────────────────────────────────────────────────────────────

async function apiFetch(path: string, token?: string): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}${path}`, { headers, next: { revalidate: 10 } });
  if (!res.ok) throw new Error(`API ${path} responded ${res.status}`);
  return res.json();
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');
  return q ? `?${q}` : '';
}

// ─── Tools ────────────────────────────────────────────────────────────────────

const searchAthletesTool = (token?: string) =>
  tool(
    async ({ name, position, club_id, limit }) => {
      const data = await apiFetch(
        `/field_players/${buildQuery({ name, position, club_id, limit: limit ?? 10 })}`,
        token,
      );
      return JSON.stringify(data);
    },
    {
      name: 'search_athletes',
      description:
        'Busca jogadores de campo. Use quando o usuário perguntar sobre atletas, jogadores, atacantes, meias, defensores ou laterais.',
      schema: z.object({
        name: z.string().optional().describe('Filtrar por nome (parcial)'),
        position: z.string().optional().describe('Filtrar por posição: Atacante, Meio-Campista, Defensor, Lateral'),
        club_id: z.number().optional().describe('Filtrar por ID do clube'),
        limit: z.number().optional().describe('Máximo de resultados (padrão: 10)'),
      }),
    },
  );

const searchGoalkeepersTool = (token?: string) =>
  tool(
    async ({ name, club_id, limit }) => {
      const data = await apiFetch(
        `/goalkeepers/${buildQuery({ name, club_id, limit: limit ?? 10 })}`,
        token,
      );
      return JSON.stringify(data);
    },
    {
      name: 'search_goalkeepers',
      description: 'Busca goleiros. Use quando o usuário perguntar sobre goleiros.',
      schema: z.object({
        name: z.string().optional().describe('Filtrar por nome'),
        club_id: z.number().optional().describe('Filtrar por ID do clube'),
        limit: z.number().optional().describe('Máximo de resultados'),
      }),
    },
  );

const getClubsTool = (token?: string) =>
  tool(
    async ({ limit }) => {
      const data = await apiFetch(`/clubs/${buildQuery({ limit: limit ?? 20 })}`, token);
      return JSON.stringify(data);
    },
    {
      name: 'get_clubs',
      description: 'Lista os clubes cadastrados no sistema.',
      schema: z.object({
        limit: z.number().optional().describe('Máximo de clubes a retornar'),
      }),
    },
  );

const getClubDetailsTool = (token?: string) =>
  tool(
    async ({ club_id }) => {
      const data = await apiFetch(`/clubs/${club_id}`, token);
      return JSON.stringify(data);
    },
    {
      name: 'get_club_details',
      description: 'Retorna detalhes completos de um clube (jogadores, goleiros, títulos, etc.) dado o ID.',
      schema: z.object({
        club_id: z.number().describe('ID do clube'),
      }),
    },
  );

const getTopScorersTool = (token?: string) =>
  tool(
    async ({ limit, position, club_id }) => {
      const data = await apiFetch(
        `/statistics/top_goal_scorers/${buildQuery({ limit: limit ?? 7, position, club_id })}`,
        token,
      );
      return JSON.stringify(data);
    },
    {
      name: 'get_top_scorers',
      description: 'Retorna o ranking dos maiores artilheiros.',
      schema: z.object({
        limit: z.number().optional().describe('Quantidade de atletas no ranking'),
        position: z.string().optional().describe('Filtrar por posição'),
        club_id: z.number().optional().describe('Filtrar por clube'),
      }),
    },
  );

const getTopStatisticTool = (token?: string) =>
  tool(
    async ({ statistic, limit, club_id }) => {
      const data = await apiFetch(
        `/statistics/top_players_by_statistic/${buildQuery({ statistic, limit: limit ?? 7, club_id })}`,
        token,
      );
      return JSON.stringify(data);
    },
    {
      name: 'get_top_statistic',
      description:
        'Ranking de atletas por qualquer estatística. Estatísticas válidas: goals, assists, total_shots, shots_on_goal, goals_conceded, saves, fouls_suffered, fouls_committed, yellow_cards, red_cards.',
      schema: z.object({
        statistic: z.string().describe('Nome da estatística'),
        limit: z.number().optional(),
        club_id: z.number().optional(),
      }),
    },
  );

// ─── Agent factory ────────────────────────────────────────────────────────────

function buildAgent(token?: string) {
  const model = new ChatMistralAI({
    apiKey: process.env.MISTRAL_API_KEY,
    model: 'mistral-large-latest',
    temperature: 0,
  });

  const tools = [
    searchAthletesTool(token),
    searchGoalkeepersTool(token),
    getClubsTool(token),
    getClubDetailsTool(token),
    getTopScorersTool(token),
    getTopStatisticTool(token),
  ];

  return createReactAgent({ llm: model, tools });
}

// ─── API pública ──────────────────────────────────────────────────────────────

const AGENT_SYSTEM = `Você é o Assistente Inteligente do CBF Manager.
Quando precisar de dados de atletas, clubes ou estatísticas, use as ferramentas disponíveis — nunca invente números.
Responda sempre em português do Brasil, de forma profissional e objetiva.
Use markdown para formatar a resposta (listas, tabelas, negrito).`;

export async function runAgentAction(
  question: string,
  token?: string,
): Promise<{ success: true; reply: string; toolsUsed: string[] } | { success: false; error: string }> {
  try {
    const agent = buildAgent(token);

    const result = await agent.invoke({
      messages: [
        { role: 'system', content: AGENT_SYSTEM },
        new HumanMessage(question),
      ],
    });

    // Extrair resposta final e nomes das ferramentas usadas
    const allMessages = result.messages as Array<{ role?: string; content?: unknown; name?: string }>;
    const toolsUsed = allMessages
      .filter((m) => m.name !== undefined)
      .map((m) => m.name as string)
      .filter((v, i, a) => a.indexOf(v) === i);

    const lastMsg = allMessages[allMessages.length - 1];
    const reply =
      typeof lastMsg?.content === 'string'
        ? lastMsg.content
        : JSON.stringify(lastMsg?.content ?? '');

    return { success: true, reply, toolsUsed };
  } catch (error) {
    console.error('[runAgentAction] error:', error);
    return { success: false, error: 'Falha ao executar o agente de IA. Tente novamente.' };
  }
}
