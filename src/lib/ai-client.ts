/**
 * Singleton do cliente NVIDIA NIM para todo o projeto.
 * Importar esta instância em vez de criar novas em cada arquivo.
 *
 * Uso:
 *   import { nvidiaClient } from '@/lib/ai-client';
 */
import { ChatOpenAI } from '@langchain/openai';

const nvidiaConfig = {
  apiKey: process.env.NVIDIA_API_KEY,
  configuration: {
    baseURL: process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
  },
  model: process.env.NVIDIA_MODEL || 'meta/llama-3.1-8b-instruct',
};

export const nvidiaClient = new ChatOpenAI(nvidiaConfig);

export const createNvidiaClient = (temperature = 0) =>
  new ChatOpenAI({ ...nvidiaConfig, temperature });
