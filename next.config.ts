import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Expõe USER_ID ao client para o gate de personalização do questionário.
  env: {
    USER_ID: process.env.USER_ID,
  },
};

export default nextConfig;
