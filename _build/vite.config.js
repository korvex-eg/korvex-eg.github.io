import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base '/' عشان الصفحات اللي جوه فولدرات (زي /protein/ و /p/<id>/) تلاقي ملفات assets
export default defineConfig({ base: '/', plugins: [react()] });
