import { defineConfig } from 'wxt';

const DEFAULT_API_BASE = 'http://127.0.0.1:8787';

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifestVersion: 3,
  srcDir: 'src',
  modules: ['@wxt-dev/module-svelte'],
  // WXT carga .env / .env.production antes de construir el manifest.
  manifest: ({ browser }) => {
    const apiBase = (process.env.WXT_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, '');
    return {
      name: 'Paper Finder',
      description:
        'Encuentra todas las versiones legales y gratuitas de un artículo científico: publicada, aceptada o preprint.',
      permissions: ['storage'],
      host_permissions: [`${apiBase}/*`],
      ...(browser === 'firefox' && {
        browser_specific_settings: {
          gecko: {
            id: 'paper-finder@dkysuarez',
            // 142+: soporta data_collection_permissions en escritorio y Android.
            strict_min_version: '142.0',
            // Mozilla exige declarar qué datos salen del navegador. Enviamos al
            // backend el DOI/arXiv ID leído de la página: contenido del sitio.
            data_collection_permissions: {
              required: ['websiteContent'],
            },
          },
        },
      }),
    };
  },
});
