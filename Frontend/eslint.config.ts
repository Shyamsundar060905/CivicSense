import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import prettier from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    plugins: {
      js,
      prettier,
    },
    extends: [
      "js/recommended",
      prettierConfig, // disables conflicting rules
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      "prettier/prettier": "error", // show prettier issues as errors
    },
  },

  tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
]);
