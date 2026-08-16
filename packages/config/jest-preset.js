/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  moduleFileExtensions: ["js", "json", "ts"],
  testRegex: ".*\\.(spec|test)\\.ts$",
  collectCoverageFrom: ["src/**/*.(t|j)s", "!src/**/*.module.ts", "!src/main.ts"],
  coverageDirectory: "coverage",
  transform: {
    "^.+\\.(t|j)s$": ["ts-jest", { isolatedModules: true }],
  },
};
