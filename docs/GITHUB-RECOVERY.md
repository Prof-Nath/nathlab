# Private GitHub connection and source recovery

The existing Sites application and source history must remain intact. Creating a source recovery copy is not a new hosted application. Do not create another Site or change `.openai/hosting.json`.

## What the owner must provide

1. Add/connect GitHub in ChatGPT and authorize the correct GitHub user or organization.
2. Confirm the exact private repository URL ending in `/nathlab` and whether it exists or should be created.
3. Allow read access to inspect branches/history and write access to repository contents for the intended source push. Limit access to this repository where supported. Additional workflow permission is needed only if workflow files are actually present and being pushed.
4. If GitHub writes are unsupported by the connection, use normal Git/GitHub CLI authentication locally. Never paste passwords, access tokens, API keys or SSH private keys in chat.

A connection suggestion is not a completed installation or authorization. No GitHub repository was created or pushed during this sprint without that access.

## Export types

- `nathlab-source.zip`: readable tracked files from the final sprint commit, including schema, migrations, tests, docs, assets and vendored runtime. Extract and open the folder in VS Code. It excludes `.git`, dependencies, generated output, local runtime databases, and untracked secrets. It does not contain Git history or production learner data.
- `nathlab-history.bundle`: Git history/refs for recovery. It is a binary Git archive and should be opened using Git, not a text editor.
- Source and bundle are not production D1 backups. They cannot recover learner records, evidence or credentials held by the hosting provider.

## Restore a source checkout on the owner's laptop

With Git installed, open PowerShell in the download directory:

```powershell
git clone -b main .\nathlab-history.bundle nathlab-recovered
cd nathlab-recovered
git log -3 --oneline
git status --short
```

Compare the restored HEAD with the exact hash provided in the sprint completion report. Keep the bundle private: it contains source history and the private owner authorization address, even though raw runtime credentials are not included.

## Add GitHub without destroying existing history

Replace the placeholder URL with the owner-confirmed private repository URL. Do not replace a working Sites remote or use mirror/force pushes.

```powershell
git remote add github https://github.com/YOUR-USERNAME/nathlab.git
git ls-remote --heads github
```

If the repository is verified empty, a normal `git push github main` can add the source history. If it already contains history, inspect it first. For unrelated existing history, push the recovered history to a new owner-approved branch, for example `git push github main:sites-recovery-20261013`, then review an intentional merge separately. Never use `--force`, `--mirror`, delete branches, or reinitialize the repository to bypass a rejection.

GitHub source persistence does not automatically move the deployed backend, D1 data or authentication. Preserve the existing hosting configuration until a separately planned migration is approved.

Official references:

- https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
- https://docs.github.com/en/get-started/git-basics/managing-remote-repositories
- https://git-scm.com/docs/git-bundle
