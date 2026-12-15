import { defineConfig } from 'vite';

// base relative : l'application peut être servie depuis n'importe quel sous-dossier (https obligatoire pour les capteurs).
export default defineConfig({
  base: './',
  build: { target: ['safari15', 'chrome100'], assetsInlineLimit: 0 },
  server: { host: true }
});
