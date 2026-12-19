import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://cronologia-escatologica.vercel.app',
  integrations: [react()],
});
