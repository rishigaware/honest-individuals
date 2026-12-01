import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Libraries go in their own chunks (React, the GSAP animation engine, everything else),
        // so no single file is oversized and the browser can cache them apart from the app code
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 3 },
            { name: 'gsap', test: /node_modules[\\/](gsap|@gsap)[\\/]/, priority: 2 },
            // (library CSS such as lenis.css stays in the main stylesheet: one CSS request)
            { name: 'vendor', test: (id) => /node_modules[\\/]/.test(id) && !/\.css($|\?)/.test(id), priority: 1 },
          ],
        },
      },
    },
  },
})
