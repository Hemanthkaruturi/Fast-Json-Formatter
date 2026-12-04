// GroundWork standard JS/TS lint rules (STANDARD.md §5i). Change a rule only on purpose, with a reason.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
  { ignores: ["dist/", "build/", "coverage/", "node_modules/", ".devin/", ".codex/", ".claude/", ".agents/", ".next/", "next-env.d.ts", "src/pages/pkg/"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  prettier,
  {
    // Environments: the page runs in a browser; the browser tests run in Node.
    files: ["src/pages/**/*.js"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["tests/**/*.{ts,mjs}"],
    languageOptions: { globals: globals.node },
  },
  {
    rules: {
      eqeqeq: "error",
      "no-empty": "error", // no swallowed errors: catch (e) {}
      "no-console": ["warn", { allow: ["warn", "error"] }], // use the project's logger
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": "allow-with-description" },
      ],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
);
