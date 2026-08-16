/**
 * Shared ESLint preset — enforces SRS §16 (Coding Standards).
 * Every app extends this instead of redefining its own rules, so a standard
 * changed here applies everywhere at once instead of drifting per-app.
 */
module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  parserOptions: {
    project: true,
    sourceType: "module",
  },
  plugins: ["@typescript-eslint", "import"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended-type-checked",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "prettier",
  ],
  rules: {
    // §16: "no `any` without an explicit, reviewed justification comment"
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unsafe-assignment": "error",
    "@typescript-eslint/no-unsafe-call": "error",
    "@typescript-eslint/no-unsafe-member-access": "error",
    "@typescript-eslint/explicit-function-return-type": [
      "warn",
      { allowExpressions: true },
    ],
    "@typescript-eslint/no-floating-promises": "error",
    "import/order": [
      "error",
      {
        groups: ["builtin", "external", "internal", "parent", "sibling", "index"],
        "newlines-between": "always",
        alphabetize: { order: "asc" },
      },
    ],
    // §16: raw SQL / `new`-ing dependencies discouraged; enforced case-by-case
    // in module-level overrides since a single blanket rule can't express it.
    "no-console": ["error", { allow: ["warn", "error"] }],
  },
  ignorePatterns: ["dist", ".next", "coverage", "node_modules"],
};
