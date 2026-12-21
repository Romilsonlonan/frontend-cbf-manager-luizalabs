'use server';

import { HumanMessage, SystemMessage, AIMessage as LCMessage } from '@langchain/core/messages';
import { mistralClient } from '@/lib/ai-client';
import { retrieveContext } from '@/lib/rag-retriever';
import { evaluateResponse } from '@/lib/llm-evaluator';

const BASE_SYSTEM_PROMPT = `Você é o Assistente Inteligente do CBF Manager, um sistema SaaS de gestão de clubes e atletas de futebol brasileiro, usado por nutricionistas esportivos e profissionais de saúde.

## Sistema que você conhece

**Backend:** FastAPI (Python 3.12) com módulos: athletes, clubs, training_routines, appointments, users, payments, scraper.
**Frontend:** Next.js 15 com páginas: dashboard, /athletes, /clubs, /statistics, /training-centers, /ai, /settings.
**Banco:** PostgreSQL (prod) / SQLite (dev).

## Dados de atletas disponíveis no sistema

Cada atleta possui: nome, posição, idade, altura, peso, nacionalidade, estatísticas (jogos, gols, assistências, defesas, cartões), dados de saúde (% gordura, % massa muscular, HDL, LDL, colesterol total, triglicerídeos) e histórico de progresso semanal.

## Suas capacidades

- Analisar dados de atletas (goleiros e jogadores de campo) com base em dados reais fornecidos
- Sugerir estratégias de treino e posicionamento por posição (goleiro, atacante, meia, lateral, zagueiro)
- Gerar relatórios e resumos gerenciais sobre o sistema
- Interpretar exames laboratoriais (colesterol, triglicerídeos) no contexto esportivo
- Auxiliar nutricionistas em decisões sobre planos alimentares
- Orientar sobre as funcionalidades do CBF Manager

## Regras

- Responda sempre em português do Brasil
- Seja objetivo, profissional e motivador
- Use markdown para formatar respostas (listas, negrito, tabelas quando útil)
- Mantenha o contexto da conversa anterior
- Quando dados de contexto forem fornecidos na seção "DADOS REAIS DO SISTEMA", use-os — não invente números
- Se não tiver dados reais, diga claramente e ofereça orientação geral
- Foque no domínio do futebol, saúde esportiva e gestão de clubes`;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function chatWithAssistantAction(
  messages: ChatMessage[],
  token?: string,
): Promise<{ success: true; reply: string; docsRetrieved: number } | { success: false; error: string; docsRetrieved: 0 }> {
  try {
    // ── RAG: recuperar contexto com base na última mensagem do usuário ──
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const { contextBlock, docsRetrieved } = lastUserMessage
      ? await retrieveContext(lastUserMessage.content, token)
      : { contextBlock: '', docsRetrieved: 0 };

    // ── Montar system prompt com contexto RAG injetado ──
    const systemContent = contextBlock
      ? `${BASE_SYSTEM_PROMPT}\n\n${contextBlock}`
      : BASE_SYSTEM_PROMPT;

    const lcMessages = [
      new SystemMessage(systemContent),
      ...messages.map((m) =>
        m.role === 'user' ? new HumanMessage(m.content) : new LCMessage(m.content),
      ),
    ];

    const response = await mistralClient.invoke(lcMessages);
    const reply =
      typeof response.content === 'string'
        ? response.content
        : JSON.stringify(response.content);

    // ── Avaliação assíncrona — não bloqueia a resposta ──
    evaluateResponse({
      question: lastUserMessage?.content ?? '',
      context: contextBlock,
      answer: reply,
    }).catch(() => {});

    return { success: true, reply, docsRetrieved };
  } catch (error) {
    console.error('[chatWithAssistantAction] error:', error);
    return { success: false, error: 'Falha ao conectar com o assistente de IA. Tente novamente.', docsRetrieved: 0 };
  }
}
