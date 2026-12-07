// ADR-0008 (Conventional Commits) + ADR-0012 (scopes).
const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['cms', 'web', 'access', 'db', 'ci', 'docs', 'deps', 'repo']],
  },
  // ADR-0024: Dependabot's commit bodies have long lines. Its PR title is still checked
  // and is what lands on main.
  ignores: [(message) => /^Signed-off-by: dependabot\[bot\]/m.test(message)],
}

export default config
