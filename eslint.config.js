// The ESLint configuration (D-83). The ESLint rules are the rules of the ESLint configuration of
// Zeg, without zeg/library and zeg/markdown. The kit sets three ESLint rules (D-84). Prettier sets
// the layout (see .prettierrc.json). ESLint finds code that is hard to read or that can be wrong.
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

// The files *.config.js run in Node.js. All other code runs in workerd.
const NODE_FILES = ['*.config.js'];

export default defineConfig([
  // ESLint ignores node_modules/ by default. The tools of the kit write the files in coverage/, dist/, and .wrangler/.
  globalIgnores(['coverage/', 'dist/', '.wrangler/']),

  {
    name: 'kit/javascript',
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      // Braces for the body of each if, else, for, while, and do statement
      curly: ['error', 'all'],
      // Readability
      'no-nested-ternary': 'error',
      'no-else-return': ['error', { allowElseIf: false }],
      'no-lonely-if': 'error',
      'no-unneeded-ternary': 'error',
      'no-implicit-coercion': 'error',
      'no-multi-assign': 'error',
      'no-sequences': 'error',
      'no-param-reassign': 'error',
      'one-var': ['error', 'never'],
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': ['error', 'always'],
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'dot-notation': 'error',
      yoda: 'error',
      'max-params': ['error', 4],
      // Code that can be wrong
      eqeqeq: ['error', 'always'],
      'consistent-return': 'error',
      'no-throw-literal': 'error',
      'prefer-promise-reject-errors': 'error',
      'no-unused-expressions': 'error',
      'no-useless-return': 'error',
      'no-useless-concat': 'error',
      'no-useless-rename': 'error',
      'no-undef-init': 'error',
      'no-lone-blocks': 'error',
      'prefer-object-has-own': 'error',
      // Two migrations with the same name: JavaScript keeps only the last one (D-83).
      'no-dupe-keys': 'error',
      // Sorted object keys in the object literal of the migrations change the order of the migrations (D-83).
      'sort-keys': 'off',
      // The kit uses the classic zod API (D-32) and the Workers Vitest plugin (D-16). This rule blocks each import from zod/* and from @cloudflare/vitest-pool-workers (D-84).
      // The rule also blocks each import that starts with ../ and each import of the form ./folder/file.js. Use an import alias of the field "imports" of package.json for a file of another folder (D-127).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['zod/*'], message: 'Use the classic API from "zod" (D-32).' },
            {
              group: ['@cloudflare/vitest-pool-workers', '@cloudflare/vitest-pool-workers/*'],
              message: 'Use @cloudflare/vitest-plugin (D-16).',
            },
            {
              group: ['..', '../', '../*', './*/*'],
              message:
                'Use an import alias, for example "#/events/UserRegistered.js". Use "./" only for a file in the same folder (D-127).',
            },
          ],
        },
      ],
    },
  },

  // Code that runs in workerd: the Worker and the tests
  {
    name: 'kit/globals-worker',
    files: ['**/*.js'],
    ignores: NODE_FILES,
    languageOptions: { globals: globals.serviceworker },
  },
  {
    name: 'kit/globals-node',
    files: NODE_FILES,
    languageOptions: { globals: globals.nodeBuiltin },
  },
]);
