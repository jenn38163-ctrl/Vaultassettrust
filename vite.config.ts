import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const disableHMR = process.env.DISABLE_HMR === 'true';
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve('.'),
        'firebase/app': '@firebase/app',
        'firebase/firestore': '@firebase/firestore',
        'firebase/auth': '@firebase/auth',
      },
      dedupe: ['firebase', '@firebase/app', '@firebase/firestore', '@firebase/auth'],
    },
    optimizeDeps: {
      exclude: [
        'firebase/app',
        'firebase/firestore',
        'firebase/auth',
        '@firebase/app',
        '@firebase/firestore',
        '@firebase/auth'
      ],
    },
    build: {
      target: 'esnext',
      minify: false,
      cssMinify: false,
      sourcemap: false, // Disables sourcemaps to save memory
      chunkSizeWarningLimit: 10000,
      rollupOptions: {
        cache: false, // Disables AST caching to save enormous memory
        maxParallelFileOps: 1,
        treeshake: false, // Disable expensive graph analysis to fit under container limit
      }
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !disableHMR,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: disableHMR ? null : {},
    },
  };
});
