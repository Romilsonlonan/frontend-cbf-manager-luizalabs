/**
 * Singleton do cliente Mistral AI para todo o projeto.
 * Importar esta instância em vez de criar novas em cada arquivo.
 *
 * Uso:
 *   import { mistralClient } from '@/lib/ai-client';
 */
import { ChatMistralAI } from '@langchain/mistralai';

export const mistralClient = new ChatMistralAI({
  apiKey: process.env.MISTRAL_API_KEY,
  model: 'mistral-large-latest',
});
