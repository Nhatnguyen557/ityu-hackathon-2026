import fs from 'node:fs';
import { defineConfig } from 'vite';

const indexPath = new URL('./index.html', import.meta.url).pathname;
const landingPath = new URL('./de-bai.html', import.meta.url).pathname;

export default defineConfig({
  build: {
    rollupOptions: {
      input: fs.existsSync(indexPath)
        ? { main: indexPath, landing: landingPath }
        : { landing: landingPath },
    },
  },
});
