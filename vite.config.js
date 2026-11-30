import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Identificador de cada publicación: la app lo compara con /version.json para avisar que hay una versión nueva
const buildId = Date.now().toString(36);
const versionFile = () => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: buildId }) });
  },
});

export default defineConfig({
  plugins: [react(), versionFile()],
  define: { __BUILD_ID__: JSON.stringify(buildId) },
});
