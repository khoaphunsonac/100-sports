import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://khoaphunsonac.github.io',
  base: '/100-sports',
  trailingSlash: 'always',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // Ổ /mnt/* trong WSL không báo thay đổi file, phải dò định kỳ thì dev mới tự tải lại.
    server: { watch: { usePolling: Boolean(process.env.WSL_DISTRO_NAME), interval: 500 } },
  },
});
