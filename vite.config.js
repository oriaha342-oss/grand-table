import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// נתיב יחסי, כדי שהאתר יעבוד בכל כתובת של GitHub Pages
export default defineConfig({ base: './', plugins: [react()] });
