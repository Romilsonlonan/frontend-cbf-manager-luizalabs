'use server';

/**
 * Embeddings Store — armazena e busca planos nutricionais por similaridade semântica.
 *
 * Estratégia (zero-deps extras):
 *   - Gera embeddings via Mistral Embeddings API (já na stack: @langchain/mistralai)
 *   - Persiste vetores em melhor-sqlite3 (já na stack) como JSON serializado
 *   - Busca por cosine similarity em memória (tamanho gerenciável: <10k planos)
 *
 * Uso:
 *   await upsertPlanEmbedding(planId, planText, athleteName)
 *   const similar = await searchSimilarPlans(query, topK)
 */

import Database from 'better-sqlite3';
import path from 'path';
import { MistralAIEmbeddings } from '@langchain/mistralai';
import fs from 'fs';

// ─── Configuração ─────────────────────────────────────────────────────────────

const DB_PATH = path.join(process.cwd(), 'embeddings.db');

const embedder = new MistralAIEmbeddings({
  apiKey: process.env.MISTRAL_API_KEY,
  model: 'mistral-embed',
});

// ─── Singleton DB ─────────────────────────────────────────────────────────────

let _db: ReturnType<typeof Database> | null = null;

function getDb(): ReturnType<typeof Database> {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.exec(`
      CREATE TABLE IF NOT EXISTS plan_embeddings (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        plan_id     INTEGER UNIQUE NOT NULL,
        athlete_name TEXT NOT NULL,
        plan_snippet TEXT NOT NULL,
        embedding   TEXT NOT NULL,
        created_at  TEXT DEFAULT (datetime('now'))
      )
    `);
  }
  return _db;
}

// ─── Similaridade cosine ──────────────────────────────────────────────────────

function cosine(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ─── API pública ──────────────────────────────────────────────────────────────

export interface SimilarPlan {
  plan_id: number;
  athlete_name: string;
  plan_snippet: string;
  similarity: number;
}

/**
 * Gera e persiste o embedding de um plano nutricional.
 * Chamado sempre que um novo plano é salvo.
 */
export async function upsertPlanEmbedding(
  planId: number,
  planText: string,
  athleteName: string,
): Promise<void> {
  const snippet = planText.slice(0, 500);
  const [vector] = await embedder.embedDocuments([snippet]);

  const db = getDb();
  db.prepare(`
    INSERT INTO plan_embeddings (plan_id, athlete_name, plan_snippet, embedding)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(plan_id) DO UPDATE SET
      athlete_name = excluded.athlete_name,
      plan_snippet = excluded.plan_snippet,
      embedding    = excluded.embedding
  `).run(planId, athleteName, snippet, JSON.stringify(vector));
}

/**
 * Busca os planos mais similares a uma query de texto.
 * Retorna topK resultados ordenados por similaridade decrescente.
 */
export async function searchSimilarPlans(
  query: string,
  topK: number = 3,
): Promise<SimilarPlan[]> {
  const db = getDb();
  const rows = db.prepare('SELECT plan_id, athlete_name, plan_snippet, embedding FROM plan_embeddings').all() as Array<{
    plan_id: number;
    athlete_name: string;
    plan_snippet: string;
    embedding: string;
  }>;

  if (!rows.length) return [];

  const [queryVector] = await embedder.embedDocuments([query]);

  return rows
    .map((row) => ({
      plan_id: row.plan_id,
      athlete_name: row.athlete_name,
      plan_snippet: row.plan_snippet,
      similarity: cosine(queryVector, JSON.parse(row.embedding) as number[]),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

/**
 * Remove o embedding de um plano deletado.
 */
export async function deletePlanEmbedding(planId: number): Promise<void> {
  getDb().prepare('DELETE FROM plan_embeddings WHERE plan_id = ?').run(planId);
}
