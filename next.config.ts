import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  // Keeps builds independent of lockfiles in parent folders.
  turbopack: { root: path.resolve(import.meta.dirname) },
};

export default config;
