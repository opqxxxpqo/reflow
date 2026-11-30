const expo = require('eslint-config-expo/flat');
module.exports = [...expo, { files: ["tests/*.js"], languageOptions: { globals: { jest: "readonly", test: "readonly", expect: "readonly", afterEach: "readonly" } } }, { ignores: ['android/**','dist/**','artifacts/**'] }];

