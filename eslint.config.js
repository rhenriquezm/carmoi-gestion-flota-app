import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    rules: {
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_|^(estado|parte|codificacion)$' }],
    },
  },
  { files: ['public/js/**/*.js'], languageOptions: { globals: globals.browser } },
  {
    files: ['src/**', 'scripts/**', 'test/**', '*.js', '*.cjs'],
    languageOptions: { globals: globals.node },
  },
];
