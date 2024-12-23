export default {
    extends: [
        "stylelint-config-standard",
        "stylelint-config-standard-scss"
    ],
    plugins: [
        "stylelint-scss",
        "stylelint-selector-bem-pattern"
    ],
    rules: {
        "selector-class-pattern": null,
        "no-empty-source": null,
        "no-duplicate-selectors": true,
        "scss/dollar-variable-pattern": "^[a-z0-9\\-_]+$",
        "scss/at-mixin-pattern": "^[a-z0-9\\-_]+$",
        "plugin/selector-bem-pattern": {
            "componentName": "[A-Z]+",
            "componentSelectors": {
                "initial": "^\\.{componentName}(?:-[a-z]+)?$",
                "combined": "^\\.combined-{componentName}-[a-z]+$"
            },
            "utilitySelectors": "^\\.util-[a-z]+$"
        },
        "no-descending-specificity": null,
        "declaration-empty-line-before": [
            "never",
            {
                "ignore": ["after-declaration", "inside-single-line-block"]
            }
        ]
    },
    ignoreFiles: [
        './build/**/*.css',
        './src/styles/var.scss',
        './src/assets/themes/**/*.css'
    ],
    "fix": true
};
