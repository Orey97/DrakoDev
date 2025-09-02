
import type { GeneratedFile } from './types';

export const STATIC_FILES: GeneratedFile[] = [
  {
    path: 'frontend/index.html',
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Generated App</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
  },
  {
    path: 'frontend/vite.config.ts',
    language: 'typescript',
    content: `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
})
`
  },
  {
    path: 'frontend/src/main.tsx',
    language: 'tsx',
    content: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
`
  },
  {
    path: 'frontend/src/index.css',
    language: 'css',
    content: `@tailwind base;
@tailwind components;
@tailwind utilities;
`
  },
  {
    path: 'backend/.env.example',
    language: 'text',
    content: `PORT=3001
`
  },
  {
    path: 'backend/.gitignore',
    language: 'text',
    content: `node_modules
.env
database.db
`
  },
  {
    path: 'frontend/.gitignore',
    language: 'text',
    content: `node_modules
dist
.env
`
  }
];
