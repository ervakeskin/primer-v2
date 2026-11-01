const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    // AI Studio linkine karşı koşmak için: CYPRESS_BASE_URL=https://... npx cypress run
    baseUrl: 'http://localhost:5173',
    viewportWidth: 390,
    viewportHeight: 844,
    supportFile: false,
    video: true,
    videoCompression: false,
    // Testler repodaki demo videosunu silmesin.
    trashAssetsBeforeRuns: false,
    screenshotOnRunFailure: true,
  },
});
