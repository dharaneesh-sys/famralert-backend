module.exports = {
  testEnvironment: "node",
  transform: {
    "^.+\\.js$": "babel-jest",
  },
  testMatch: ["**/tests/**/*.test.js"],
  setupFilesAfterSetup: ["./src/tests/setup.js"],
  verbose: true,
  testTimeout: 30000,
};
