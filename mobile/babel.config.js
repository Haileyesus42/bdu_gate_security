module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Inlines the raw .sql migration files as string literals at import time —
    // required by drizzle-kit's generated src/db/migrations/migrations.js.
    // https://orm.drizzle.team/docs/get-started/expo-new
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
