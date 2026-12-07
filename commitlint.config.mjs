// ADR-0008 (Conventional Commits) + ADR-0012 (scopes).
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['cms', 'web', 'access', 'db', 'ci', 'docs', 'deps', 'repo']],
  },
};
