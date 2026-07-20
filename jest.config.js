module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js', '**/*.spec.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/main/server.js',
    '!src/main/worker.js',
    '!src/main/scheduler.js'
  ],
  coverageDirectory: 'coverage',
  clearMocks: true,
  restoreMocks: true,
  verbose: true
};
