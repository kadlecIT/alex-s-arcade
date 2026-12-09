# Secret check: alexs-arcade

For John's review. Prepared Dec 9, 2026, about 1:05 AM CT. Checked: the working tree (tracked files) and the full git history (2 commits: b85bbae, 51851ee).
No secret values are written in this file.

## Tools

- gitleaks 8.30.1 (already installed), `gitleaks dir` on the tree and `gitleaks git` on the history.
- Hand check with `rg` on the tracked files, and `git log -p --all | rg` on the history.

## Results

| Check | Tree | Full history | Notes |
|---|---|---|---|
| gitleaks findings | 0 | 0 | |
| cPanel username (the hosting account name) | 0 | 0 | |
| IP addresses (any dotted quad, incl. 10.147.88.x) | 0 | 0 | |
| cPanel / server paths (`public_html`, `/home/...`) | 0 | 0 | Only in the two ignored `.htaccess` files, which are not committed |
| Private keys (`BEGIN ... PRIVATE KEY`) | 0 | 0 | |
| GitHub / AWS style tokens | 0 | 0 | |
| Assigned secrets (`password=`, `token:`, `api_key=` with a value) | 0 | 0 | |
| Secret-like file names (`.env`, `.pem`, `.key`, `*secret*`, `*token*`, `*password*`) | 0 | 0 | |
| Email addresses | 1 file | 1 file | `config.json` only, see below |

## Keyword hits that are not secrets

- **password** (13 files): the GPL-3.0 license text ("no special password or key"), a URL check in `js/leaving.js` that rejects links with a username or password, parents-page text ("no passwords to forget"), and the word "PASSWORD" in the Bible Words spelling list (`g/bible-words/js/words-grades.js`).
- **token** (about 55 files): comments about the asset cache-bust token (a version string), the Bible verse "for a token of a covenant", and the DOM `classList` polyfill in Seven Days.
- **secret** (10 files): game wording ("secret word", "secret row of colors") and game variables, plus a comment in `.gitignore`.
- **key=** / **api key**: 0 files.

## Email addresses

`config.json` holds two role addresses on kadlec.tech: the site contact and the schools contact. The site uses them to build its public contact links. Per the instruction, they are kept as they are. No private contact list or school pilot list was found in the tree or the history.

## Left out on purpose

- `.htaccess` and `g/.htaccess` (server config) are in the working folder but ignored by `.gitignore`, so they are not committed.
- The Forgejo repo `kadlec/alexs-arcade-grades-spelling` has its own history with deploy kits and golive docs that mention the cPanel account name and token variable names. That history was **not** imported; only the site files from its 0.1.3 payload were copied in.

## Conclusion

No keys, tokens, passwords, `.env` files, private hostnames, IPs or private contact details were found in the committed tree or history.
