/** @type {import('jest').Config} */
module.exports = {
  ...require("../../packages/config/jest-preset.js"),
  rootDir: ".",
  moduleFileExtensions: ["js", "json", "ts"],
  testRegex: "src/.*\\.spec\\.ts$",
};
