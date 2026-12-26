import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Injects optional Google Search Console meta tag and canonical URL from env vars
      {
        name: 'inject-google-site-verification',
        transformIndexHtml(html: string) {
          const tags: string[] = [];
          const rawVerif = (
            process.env.VITE_GOOGLE_SITE_VERIFICATION ||
            process.env.GOOGLE_SITE_VERIFICATION ||
            ''
          )
            .trim()
            .replace(/^["']+|["']+$/g, '')
            .trim();
          if (rawVerif) {
            const metaMatch = rawVerif.match(/content\s*=\s*["']([a-zA-Z0-9_=-]{8,128})["']/i);
            const dnsMatch = rawVerif.match(/^google-site-verification\s*=\s*([a-zA-Z0-9_=-]{8,128})$/i);
            const token =
              metaMatch?.[1] ||
              dnsMatch?.[1] ||
              (/^[a-zA-Z0-9_=-]{8,128}$/.test(rawVerif) ? rawVerif : '');
            if (token && !/google[a-zA-Z0-9_-]+\.html/i.test(token)) {
              tags.push(`<meta name="google-site-verification" content="${token}" />`);
            }
          }
          const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
          if (appUrl && /^https?:\/\//i.test(appUrl) && !/\b(localhost|127\.0\.0\.1)\b/i.test(appUrl)) {
            tags.push(`<link rel="canonical" href="${appUrl}/" />`);
            tags.push(`<meta property="og:url" content="${appUrl}/" />`);
          }
          if (tags.length === 0) return html;
          return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
