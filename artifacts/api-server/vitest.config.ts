import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: 'postgres://mock:mock@localhost:5432/mock',
    },
  },
});
