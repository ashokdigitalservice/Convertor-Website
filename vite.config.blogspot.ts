import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Blogspot / Single-File HTML Build Config
 * Run: npm run build:blogspot
 * Output: dist-blogspot/toolmitra-blogspot.html (all JS & CSS inlined into 1 file)
 */
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'inline-assets-for-blogspot',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const outDir = path.resolve(__dirname, 'dist-blogspot');
        const htmlPath = path.join(outDir, 'index.html');
        if (!fs.existsSync(htmlPath)) return;

        let html = fs.readFileSync(htmlPath, 'utf-8');

        // Inline compiled CSS files
        html = html.replace(
          /<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*\/?>/gi,
          (match, href: string) => {
            if (/^https?:\/\//i.test(href)) return match;
            const cssPath = path.resolve(outDir, href.replace(/^\.?\//, ''));
            if (!fs.existsSync(cssPath)) return match;
            const css = fs.readFileSync(cssPath, 'utf-8');
            return `<style>${css}</style>`;
          }
        );

        // Inline compiled JS module scripts (avoiding premature </script> closing tags)
        html = html.replace(
          /<script[^>]+type="module"[^>]+src="([^"]+)"[^>]*><\/script>/gi,
          (match, src: string) => {
            if (/^https?:\/\//i.test(src)) return match;
            const jsPath = path.resolve(outDir, src.replace(/^\.?\//, ''));
            if (!fs.existsSync(jsPath)) return match;
            const js = fs.readFileSync(jsPath, 'utf-8').replace(/<\/script/gi, '<\\/script');
            return `<script type="module">${js}</script>`;
          }
        );

        fs.writeFileSync(path.join(outDir, 'toolmitra-blogspot.html'), html, 'utf-8');
      },
    },
  ],
  build: {
    outDir: 'dist-blogspot',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
