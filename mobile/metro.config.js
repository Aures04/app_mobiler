const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for additional file extensions
config.resolver.assetExts.push(
  // Add any additional asset extensions here
);

// Handle node_modules properly
config.resolver.nodeModules = [
  'node_modules',
];

module.exports = config;
