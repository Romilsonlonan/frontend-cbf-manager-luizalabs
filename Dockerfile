# ============================================================
# Stage 1: deps — instala dependências
# ============================================================
FROM node:20-alpine AS deps

WORKDIR /app

# Instalar dependências do sistema necessárias
RUN apk add --no-cache libc6-compat

# Copiar arquivos de dependências
COPY package.json package-lock.json ./

# Instalar dependências de forma determinística
RUN npm ci --prefer-offline

# ============================================================
# Stage 2: builder — build da aplicação
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar node_modules do stage anterior
COPY --from=deps /app/node_modules ./node_modules

# Copiar código fonte
COPY . .

# Variáveis de ambiente necessárias para o build
ARG NEXT_PUBLIC_API_URL=http://localhost:8000
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build da aplicação (requer output: 'standalone' no next.config.ts)
RUN npm run build

# ============================================================
# Stage 3: runner — imagem mínima de produção
# ============================================================
FROM node:20-alpine AS runner

WORKDIR /app

LABEL org.opencontainers.image.title="CBF Manager Frontend" \
      org.opencontainers.image.description="Next.js frontend para gestão de clubes e atletas" \
      org.opencontainers.image.version="2.0.0" \
      org.opencontainers.image.authors="Romilson Luis"

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME="0.0.0.0"

# Criar usuário não-root
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# Copiar artefatos do build standalone
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]
