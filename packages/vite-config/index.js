const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');
const path = require('path');

const createViteConfig = (dirName, customConfig = {}) => {
  return defineConfig({
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(dirName, './src')
      }
    },
    test: {
      globals: true,
      environment: 'jsdom'
    },
    ...customConfig
  });
};

module.exports = { createViteConfig };
