'use server';

/**
 * LLM Evaluation Pipeline — avalia a qualidade das respostas do assistente.
 *
 * Métricas implementadas (todas computadas via LLM-as-judge com Mistral):
 *
 *   relevance   — A resposta responde à pergunta? (0.0 – 1.0)
 *   faithfulness — A resposta é fiel ao contexto fornecido? (0.0 – 1.0)
 *   conciseness  — A resposta é objetiva, sem divagações? (0.0 – 1.0)
 *   overall      — Nota geral (média ponderada)
 *
 * Uso:
 *   const result = await evaluateResponse({ question, context, answer })
 *
 * O resultado é persistido em SQLite (evaluations.db) para análise histórica.
 */

import Database from 'better-sqlite3';
import path from 'path';
import { ChatMistralAI } from '@langchain/mistralai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface EvaluationInput {
  question: string;
  context: string;   // Contexto RAG injetado (pode ser vazio)
  answer: string;
  sessionId?: string;
}

export interface EvaluationResult {
  relevance: number;
  faithfulness: number;
  conciseness: number;
  overall: number;
  rationale: string;
  evaluatedAt: string;
}

// ─── DB ───────────────────────────────────────────────────────────────────────

const EVAL_DB_PATH = path.join(process.cwd(), 'evaluations.db');
let _db: ReturnType<typeof Database> | null = null;

function getDb(): ReturnType<typeof Database> {
  if (!_db) {
    _db = new Database(EVAL_DB_PATH);
    _db.exec(`
      CREATE TABLE IF NOT EXISTS llm_evaluations (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id   TEXT,
        question     TEXT NOT NULL,
        answer       TEXT NOT NULL,
        has_context  INTEGER NOT NULL DEFAULT 0,
        relevance    REAL NOT NULL,
        faithfulness REAL NOT NULL,
        conciseness  REAL NOT NULL,
        overall      REAL NOT NULL,
        rationale    TEXT,
        evaluated_at TEXT DEFAULT (datetime('now'))
      )
    `);
  }
  return _db;
}

// ─── Judge ────────────────────────────────────────────────────────────────────

const judge = new ChatMistralAI({
  apiKey: process.env.MISTRAL_API_KEY,
  model: 'mistral-small-latest',   // Modelo mais barato para avaliação
  temperature: 0,
});

const JUDGE_SYSTEM = `Você é um avaliador especialista de sistemas de IA para gestão esportiva.
Avalie a qualidade da resposta de um assistente de IA com base em 3 critérios.
Responda APENAS com JSON válido, sem markdown, sem texto extra.`;

function buildJudgePrompt(input: EvaluationInput): string {
  return `PERGUNTA DO USUÁRIO:
${input.question}

${input.context ? `CONTEXTO FORNECIDO AO ASSISTENTE:\n${input.context.slice(0, 2000)}\n` : 'CONTEXTO: nenhum contexto foi fornecido ao assistente.\n'}
RESPOSTA DO ASSISTENTE:
${input.answer.slice(0, 2000)}

Avalie a resposta nos critérios abaixo. Para cada critério, dê uma nota de 0.0 a 1.0.

- relevance:    A resposta responde diretamente à pergunta?
- faithfulness: A resposta é fiel ao contexto fornecido? (se não há contexto, verifique se ela não inventa dados)
- conciseness:  A resposta é objetiva e sem divagações desnecessárias?

Responda com este JSON exato:
{
  "relevance": <número entre 0.0 e 1.0>,
  "faithfulness": <número entre 0.0 e 1.0>,
  "conciseness": <número entre 0.0 e 1.0>,
  "rationale": "<1-2 frases justificando as notas>"
}`;
}

// ─── Avaliador principal ──────────────────────────────────────────────────────

export async function evaluateResponse(
  input: EvaluationInput,
): Promise<EvaluationResult> {
  const response = await judge.invoke([
    new SystemMessage(JUDGE_SYSTEM),
    new HumanMessage(buildJudgePrompt(input)),
  ]);

  const raw = typeof response.content === 'string'
    ? response.content.trim()
    : JSON.stringify(response.content);

  // Extrai JSON mesmo que venha com markdown fences
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error(`Judge returned non-JSON: ${raw}`);

  const parsed = JSON.parse(jsonMatch[0]) as {
    relevance: number;
    faithfulness: number;
    conciseness: number;
    rationale: string;
  };

  const overall = (
    parsed.relevance * 0.4 +
    parsed.faithfulness * 0.4 +
    parsed.conciseness * 0.2
  );

  const result: EvaluationResult = {
    relevance: Math.min(1, Math.max(0, parsed.relevance)),
    faithfulness: Math.min(1, Math.max(0, parsed.faithfulness)),
    conciseness: Math.min(1, Math.max(0, parsed.conciseness)),
    overall: Math.round(overall * 100) / 100,
    rationale: parsed.rationale ?? '',
    evaluatedAt: new Date().toISOString(),
  };

  // Persistir para análise histórica
  try {
    getDb().prepare(`
      INSERT INTO llm_evaluations
        (session_id, question, answer, has_context, relevance, faithfulness, conciseness, overall, rationale)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      input.sessionId ?? null,
      input.question.slice(0, 500),
      input.answer.slice(0, 1000),
      input.context ? 1 : 0,
      result.relevance,
      result.faithfulness,
      result.conciseness,
      result.overall,
      result.rationale,
    );
  } catch {
    // Falha silenciosa — avaliação não deve bloquear o fluxo principal
  }

  return result;
}

/**
 * Retorna o histórico de avaliações para análise de tendências.
 */
export async function getEvaluationHistory(limit = 50): Promise<Array<{
  id: number;
  question: string;
  relevance: number;
  faithfulness: number;
  conciseness: number;
  overall: number;
  rationale: string;
  evaluated_at: string;
}>> {
  return getDb()
    .prepare('SELECT id, question, relevance, faithfulness, conciseness, overall, rationale, evaluated_at FROM llm_evaluations ORDER BY id DESC LIMIT ?')
    .all(limit) as ReturnType<typeof getEvaluationHistory> extends Promise<infer T> ? T : never;
}

/**
 * Retorna métricas agregadas (médias) para o dashboard.
 */
export async function getEvaluationSummary(): Promise<{
  avg_relevance: number;
  avg_faithfulness: number;
  avg_conciseness: number;
  avg_overall: number;
  total_evaluations: number;
}> {
  const row = getDb().prepare(`
    SELECT
      ROUND(AVG(relevance),    2) AS avg_relevance,
      ROUND(AVG(faithfulness), 2) AS avg_faithfulness,
      ROUND(AVG(conciseness),  2) AS avg_conciseness,
      ROUND(AVG(overall),      2) AS avg_overall,
      COUNT(*)                    AS total_evaluations
    FROM llm_evaluations
  `).get() as {
    avg_relevance: number;
    avg_faithfulness: number;
    avg_conciseness: number;
    avg_overall: number;
    total_evaluations: number;
  };
  return row;
}
