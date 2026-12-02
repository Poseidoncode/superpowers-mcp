# Security Review Checklist

Use the sections that match the project. Each line is something to look for, not something to assume.

## Commands to run (only those that match the project)

| Check | Command |
|-------|---------|
| Node dependencies | `npm audit` (read the output; do not fix with `--force` during a review) |
| Python dependencies | `pip-audit` or `safety check` |
| Other ecosystems | the ecosystem's own audit tool (`cargo audit`, `bundle audit`, `govulncheck ./...`) |
| Secrets in the working tree | `git grep -nIE '(api[_-]?key|secret|token|passw(or)?d|BEGIN [A-Z ]*PRIVATE KEY)'` and look at every `.env*` file |
| Secrets in git history | `git log --all --oneline -- '*.env' '.env*'` and `git log --all --oneline -S'sk_live'` (adapt the pattern to the key formats in use). List commits first; do not print file contents with `-p`. To inspect a value, redact it: `git show COMMIT:.env \| sed -E 's/=(.{4}).*/=\1…/'` |
| Static analysis | `semgrep --config auto .` or CodeQL, only if already installed |

A file listed in `.gitignore` can still be in history: check the history, not just the ignore file.

## API and backend

- **Authentication:** every route that is not public requires it. Look for routes registered without the auth middleware. Token secret is strong, comes from the environment, tokens expire, and the accepted algorithm is pinned.
- **Authorization:** each object read or written is checked against the caller (ownership or role). Logged in is not the same as allowed. Admin routes check the role.
- **Injection:** SQL, NoSQL, OS commands, template, and LDAP queries built by string concatenation or interpolation. Parameterized queries are fine.
- **Input handling:** validation of type, size, and format at the boundary; file upload type and path; user-controlled URLs fetched by the server (SSRF); path joins with user input (traversal); deserialization of untrusted data.
- **Passwords and sessions:** hashed with a slow, salted algorithm; no plaintext comparison; login and password reset rate-limited; cookies are `HttpOnly`, `Secure`, `SameSite`.
- **Errors and logs:** no stack traces or internal messages sent to clients; no secrets or personal data in logs.
- **CORS and headers:** no wildcard origin together with credentials; security headers set; CSRF protection where cookies carry authentication.

## Web frontend

- **XSS:** `dangerouslySetInnerHTML`, `innerHTML`, `v-html`, `document.write`, or unescaped template output fed by user data. Sanitizer present and configured.
- **Token storage:** access tokens in `localStorage` or `sessionStorage` are readable by any script on the page. Prefer an `HttpOnly` cookie.
- **Secrets in the bundle:** anything in the client code, build variables with a public prefix, or source maps is public.
- **Third-party scripts and links:** scripts loaded from other origins without integrity checks; `target="_blank"` without `rel="noopener"`; open redirects from a query parameter.
- **Content Security Policy:** present, and not defeated by `unsafe-inline` or `unsafe-eval` without reason.
- **Client-side checks only:** a hidden button or a client route guard is not authorization.

## Secrets and dependencies

- Real keys in the repo, `.env` files committed, keys in examples, CI logs, or Docker layers.
- Default or shared credentials; one secret reused across environments.
- Dependencies with known advisories, very old pinned versions, wildcard or `latest` ranges, install scripts from unknown packages, typosquatted names.
- Lockfile present and committed.

## Configuration and CI

- Debug mode or verbose errors enabled outside development; default admin accounts; open database or storage ports.
- CI: secrets exposed to pull requests from forks, `pull_request_target` running untrusted code, unpinned third-party actions, over-broad token permissions, secrets echoed in logs.
- Container or server runs as root; production and development share credentials.

## Dev environment and tooling

Read these files; never execute anything in them. Report secrets by location, first four characters, and length.

- **Runs on open or install:** `.vscode/tasks.json` with `runOn: folderOpen`, devcontainer `postCreateCommand` or `onCreateCommand`, git hooks (`.git/hooks`, `.husky`, `core.hooksPath`), `preinstall`/`install`/`postinstall` scripts in `package.json`, and a Makefile default target. Anything that runs without the user asking is a finding unless it is plainly harmless.
- **AI tool and MCP config:** `.mcp.json`, `.claude/settings*.json`, `.cursor/`, `.vscode/mcp.json` and similar. Look for plaintext tokens, permissions allowing every shell command or skipping confirmation, MCP servers or skills from unknown sources or unpinned (`npx` with no version), and project config that enables tools as soon as the project is opened.
- **Credentials in tool config:** `.npmrc`, `.pypirc`, `.netrc`, `docker-compose` environment blocks, `.env.example` holding real values. Check token scope and expiry where the file shows them.
- **Local services:** dev servers bound to `0.0.0.0`, database or debug ports (for example 9229) published to the host network, dev services with no authentication.
- **Supply chain at setup:** no lockfile, `npm install` where `npm ci` belongs, dependencies from git URLs or `latest`, setup scripts that pipe `curl` into a shell.
- **Dev data:** real user data in dev or test databases, production keys used in development.

Home-directory files (`~/.ssh`, `~/.aws`, shell history) are out of scope unless the user names them.

## What code reading cannot settle

Cloud permissions, network exposure, WAF and gateway rules, production configuration, business-logic abuse, and anything that only appears at runtime. List these in the coverage statement as needing a human or a pentest.
