
# PR Comment Overlay (v0.3.2)

Fix: call `gh api graphql` via `execFile` and pass the GraphQL query as a raw argument (no JSON.stringify),
avoiding quoting issues on Windows/Git Bash.

## Usage
- Run `PR Comment Overlay: Sync PR Comments`
- Input PR number (current repo) or PR URL.
