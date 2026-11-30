import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['loja/js/**/*.js', 'admin/js/**/*.js', 'compartilhado/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script', // scripts clássicos (abrem até com duplo clique, sem servidor)
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['warn', { args: 'after-used' }],
      eqeqeq: ['error', 'smart'],
      'prefer-const': 'error',
    },
  },
];
