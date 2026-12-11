import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react(), {
    name: 'gyntrix-offline-shell',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = [...Object.keys(bundle), 'manifest.webmanifest', 'favicon-32.png',
        'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'gyntrix-icon-512.png', 'gyntrix-icon.svg'];
      const template = readFileSync('public/sw.js', 'utf8');
      const revision = createHash('sha256').update(template).update(JSON.stringify(files)).digest('hex').slice(0, 16);
      const worker = template
        .replace('__BUILD_ID__', revision)
        .replace('/*BUILD_ASSETS*/[]', JSON.stringify(files));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: worker });
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
