import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // Point to your GraphQL server's schema
  schema: 'http://localhost:3000/graphql',

  // Where your GraphQL operations are defined
  documents: ['src/**/*.{ts,tsx}'],

  // Generate types in this location
  generates: {
    './src/core/graphql/generated/': {
      preset: 'client',
      plugins: [],
      presetConfig: {
        gqlTagName: 'gql',
      },
    },
    // Or generate a single types file:
    './src/core/graphql/types.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
      ],
    },
  },

  // Ignore errors during development if server is unavailable
  ignoreNoDocuments: true,
};

export default config;
