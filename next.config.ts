import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: '/',
        has: [{ type: 'host', value: 'ouvidoria\\..*' }],
        destination: '/denuncia',
      },
      {
        source: '/:slug([a-z0-9-]+)',
        has: [{ type: 'host', value: 'ouvidoria\\..*' }],
        destination: '/denuncia/:slug',
      },
    ]
  },
  // Expõe USER_ID ao client para o gate de personalização do questionário.
  env: {
    USER_ID: process.env.USER_ID,
  },
};

export default nextConfig;
