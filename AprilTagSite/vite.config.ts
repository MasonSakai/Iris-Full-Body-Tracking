import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import path, { resolve } from 'path';

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        babel({ presets: [reactCompilerPreset()] })
    ],
    server: {
        port: 3000,
        proxy: {
            '/socket.io': {
                target: 'http://localhost:2674',
                changeOrigin: false,
                ws: true,
            },
            // Catch-all route for requests that Vite doesn't handle directly
            '/': {
                target: 'http://localhost:2674',
                changeOrigin: true,
                bypass(req) {
                    const url = req.url || '';

                    // 1. Let Vite handle its internal HMR, client, and source files
                    if (
                        url.startsWith('/@') ||
                        url.startsWith('/src/') ||
                        url.startsWith('/node_modules/')
                    ) {
                        return url;
                    }

                    // 2. Do NOT let the '/' rule touch /socket.io requests
                    if (url.startsWith('/socket.io')) {
                        return false;
                    }
                },
            },
        },
    },
    resolve: {
        alias: {
            '@app': path.resolve(__dirname, './src/common'),
            '@base': path.resolve(__dirname, './src/base'),
            '@apriltag': path.resolve(__dirname, './src/apriltags'),
        },
    },
    build: {
        manifest: false, // Optional: generates manifest.json for backend frameworks
        rollupOptions: {
            input: [
                resolve(__dirname, 'src/base/shell.tsx'),
                resolve(__dirname, 'src/apriltags/apriltag.tsx')
            ], // Or an object for multiple entries
            output: {
                entryFileNames: '[name].js',       // Removes hash from main entry files (e.g., main.js)
                chunkFileNames: '[name].js',       // Removes hash from code-split chunks
                assetFileNames: '[name].[ext]',    // Removes hash from CSS, images, and fonts
            },
        },
    },
});