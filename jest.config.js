module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
};
