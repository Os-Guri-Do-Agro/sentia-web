import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:slug([a-z0-9-]+)',
          has: [{ type: 'host', value: 'denuncia\\..*' }],
          destination: '/denuncia/:slug',
        },
        {
          source: '/',
          has: [{ type: 'host', value: 'denuncia\\..*' }],
          destination: '/denuncia',
        },
      ],
    }
  },
  // Expõe USER_ID ao client para o gate de personalização do questionário.
  env: {
    USER_ID: process.env.USER_ID,
    // production | preview | development. Usado pelo selo "dev" ao lado da logo.
    APP_ENV: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
  },
};

export default nextConfig;
