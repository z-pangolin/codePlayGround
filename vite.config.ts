import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import monacoEditorPlugin from 'vite-plugin-monaco-editor';
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    monacoEditorPlugin.default({}),
  ],
  optimizeDeps: {
    exclude: ["@vue/repl"],
  },
  define: {
    global: 'globalThis',
  }
});
