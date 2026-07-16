const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Lets Metro resolve the .sql files drizzle-kit generates into src/db/migrations —
// babel-plugin-inline-import (see babel.config.js) turns them into string literals.
config.resolver.sourceExts.push('sql');

module.exports = config;
