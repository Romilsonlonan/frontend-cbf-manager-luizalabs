import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  // =========================================================
  // Output standalone — necessário para build Docker otimizado
  // Gera pasta .next/standalone com tudo necessário para rodar
  // =========================================================
  output: 'standalone',

  // =========================================================
  // Workspace root — evita aviso de múltiplos lockfiles
  // =========================================================
  outputFileTracingRoot: path.join(__dirname, '../..'),

  // =========================================================
  // Dev origins — permite acesso pela rede local sem aviso
  // =========================================================
  allowedDevOrigins: ['192.168.18.16'],

  // =========================================================
  // Variáveis de ambiente expostas ao cliente (browser)
  // =========================================================
  env: {
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? 'CBF Manager',
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION ?? '2.0.0',
  },

  // =========================================================
  // Headers de segurança
  // =========================================================
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },

  // =========================================================
  // Imagens externas permitidas
  // =========================================================
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/uploaded_images/**',
      },
      {
        protocol: 'https',
        hostname: '*.espncdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'a.espncdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'r2.thesportsdb.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.thesportsdb.com',
        pathname: '/**',
      },
    ],
  },

  // =========================================================
  // Rewrites — em dev local sem Nginx, proxia para o backend
  // =========================================================
  async rewrites() {
    // Apenas em desenvolvimento sem Docker
    if (process.env.NODE_ENV === 'development' && !process.env.DOCKER_ENV) {
      return [
        {
          source: '/api/:path*',
          destination: `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'}/:path*`,
        },
      ]
    }
    return []
  },

  // =========================================================
  // TypeScript e ESLint — não falham o build em produção por avisos
  // =========================================================
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },

  // =========================================================
  // Experimentos
  // =========================================================
  experimental: {
    // Otimização de pacotes pesados
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-icons',
      'recharts',
      'framer-motion',
    ],
  },
}

export default nextConfig
