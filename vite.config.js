import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { onRequestGet } from './functions/api/play/[word1]/[word2].js';

function localPagesFunctionPlugin() {
  const middleware = async (req, res, next) => {
    const match = req.url && req.url.match(/^\/api\/play\/([^/?]+)\/([^/?]+)\/?$/);
    if (!match || req.method !== 'GET') {
      return next();
    }
    try {
      const response = await onRequestGet({
        params: { word1: match[1], word2: match[2] },
        env: {},
        request: new Request(`http://localhost${req.url}`),
        waitUntil: (promise) => {
          Promise.resolve(promise).catch(() => {});
        },
      });
      res.statusCode = response.status;
      response.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      res.end(await response.text());
    } catch (err) {
      next(err);
    }
  };

  return {
    name: 'local-pages-function',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), localPagesFunctionPlugin()],
  build: {
    outDir: 'dist',
  },
});
