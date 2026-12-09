/** Jest 30: unit and integration tests. End-to-end tests run in Playwright. */
export default {
  testEnvironment: 'node',
  testMatch: ['**/test/**/*.test.ts', '**/tests/unit/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/tests/e2e/'],
  transform: {
    '^.+\\.(t|j)sx?$': [
      '@swc/jest',
      { jsc: { target: 'es2022', parser: { syntax: 'typescript', importAttributes: true }, experimental: { keepImportAttributes: false } }, module: { type: 'commonjs' } },
    ],
  },
  transformIgnorePatterns: ['/node_modules/(?!(\\.bun/)?(zod|cookie|@spalonsoft))'],
  moduleNameMapper: {
    '^@spalonsoft/contracts/public/lead$': '<rootDir>/packages/contracts/src/public/lead.ts',
    '^@spalonsoft/ui/tokens$': '<rootDir>/packages/ui/src/tokens/index.ts',
  },
};
