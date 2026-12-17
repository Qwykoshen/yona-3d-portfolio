import { resolve } from 'node:path'
import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import viteCompression from 'vite-plugin-compression';
import { generateSeoHtml } from './seo-plugin.js';

const PAGES_BASE = '/yona-3d-portfolio/';

// Vite rebases imported assets, HTML and CSS, but not public-file strings in JS/JSX.
// Match only the beginning of a local asset literal (including template literals
// and inline CSS url()). Leave imports, external URLs and already-based paths alone.
function basePublicAssetLiterals() {
  let base, srcDir;
  const assetRoot = /(["'`]|url\(\s*)\/(?=(?:textures|models|images|fonts|sounds|videos|cursors|resume)\/)/g;
  return {
    name: 'base-public-asset-literals',
    enforce: 'pre',
    configResolved(config) {
      base = config.base;
      srcDir = normalizePath(resolve(config.root, 'src')) + '/';
    },
    transform(code, id) {
      if (base === '/' || !id.startsWith(srcDir) || !/\.[jt]sx?$/.test(id)) return;
      const result = code.replace(assetRoot, (_, opening) => opening + base);
      if (result !== code) return { code: result, map: null };
    },
  };
}

function serveStaticStartPage() {
  function install(server) {
    const start = `${server.config.base}start`;
    server.middlewares.use((req, res, next) => {
      const queryAt = req.url.indexOf('?');
      const pathname = queryAt < 0 ? req.url : req.url.slice(0, queryAt);
      const search = queryAt < 0 ? '' : req.url.slice(queryAt);
      if (pathname === start) {
        res.writeHead(302, { Location: `${start}/${search}` });
        return res.end();
      }
      if (pathname === `${start}/`) req.url = `${start}/index.html${search}`;
      next();
    });
  }
  return {
    name: 'serve-static-start-page',
    configureServer: install,
    configurePreviewServer: install,
  };
}

// Pages has no SPA fallback: serve the same built entry for each known room.
function staticRoomEntries() {
  return {
    name: 'static-room-entries',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const entry = bundle['index.html'];
      for (const room of ['gallery', 'studio', 'about', 'contact']) {
        this.emitFile({ type: 'asset', fileName: `${room}/index.html`, source: entry.source });
      }
    },
  };
}

// The CLI can override base for other hosts (e.g. vite build --base /).
export default defineConfig(({ command, isPreview }) => ({
  base: (command === 'build' || isPreview) && !process.env.CF_PAGES ? PAGES_BASE : '/',
  plugins: [basePublicAssetLiterals(), serveStaticStartPage(), react(), viteCompression(), generateSeoHtml(), staticRoomEntries()],
  server: {
    proxy: {
      '/sanity-cdn': {
        target: 'https://cdn.sanity.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/sanity-cdn/, '')
      }
    }
  }
}))
