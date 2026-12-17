import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import vue from 'eslint-plugin-vue';
import globals from 'globals';
import ts from 'typescript-eslint';

export default defineConfig(
    // The starter kits are Laravel apps with their own linter and formatter, checked in their own job.
    { ignores: ['**/dist', 'test-results', 'playwright-report', 'kits'] },
    js.configs.recommended,
    ts.configs.recommended,
    vue.configs['flat/recommended'],
    stylistic.configs.customize({ indent: 4, semi: true, braceStyle: '1tbs', arrowParens: true, quoteProps: 'as-needed' }),
    {
        languageOptions: { globals: { ...globals.browser, ...globals.node } },
        rules: {
            '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true, allowTemplateLiterals: 'always' }],
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],

            // Where a line breaks is up to the author.
            '@stylistic/list-style': 'off',
            '@stylistic/operator-linebreak': 'off',
            '@stylistic/indent-binary-ops': 'off',
            'vue/max-attributes-per-line': 'off',
            'vue/singleline-html-element-content-newline': 'off',
            'vue/attributes-order': 'off',

            // TypeScript already checks props, and demos are named after their component.
            'vue/require-default-prop': 'off',
            'vue/multi-word-component-names': 'off',
        },
    },
    {
        files: ['**/*.vue'],
        languageOptions: { parserOptions: { parser: ts.parser } },
        rules: {
            'vue/html-indent': ['error', 4],
            'vue/html-self-closing': ['error', { html: { void: 'always' } }],
            // A closing script tag inside a string has to be escaped.
            'no-useless-escape': 'off',
        },
    },
    {
        // The chart library only accepts its own prop names.
        files: ['registry/x/chart/*.vue'],
        rules: { 'vue/attribute-hyphenation': 'off' },
    },
    {
        // A schema from any library has to fit.
        files: ['registry/x/form/validation.ts'],
        rules: { '@typescript-eslint/no-explicit-any': 'off' },
    },
    {
        files: ['**/*.test.ts'],
        rules: { 'vue/one-component-per-file': 'off' },
    },
);
