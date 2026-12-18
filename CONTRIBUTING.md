# Contributing to EDUOTAGA

Several people work on this repo from different computers. Follow these
steps every time, so nobody works on an old copy and `main` (the live
site) only changes through reviewed pull requests.

## The rules

1. **Pull first.** Before you start work, get the latest `main`.
2. **Never push to `main`.** Every change goes on its own branch.
3. **Check again before pushing.** Pull anything that landed on `main`
   while you were working.
4. **Open a pull request.** Merge only after the checks pass and someone
   has reviewed it.

## Step by step

```bash
# 1. Pull first: start from the latest main
git checkout main
git fetch --prune origin
git pull --ff-only origin main

# 2. Make a branch for this change
git checkout -b feat/short-description     # or fix/..., docs/...

# ...edit files...

# 3. Test
npm test

# 4. Check again for anything new on main, then bring it into your branch
git fetch origin
git log --oneline HEAD..origin/main        # empty output = nothing new
git merge origin/main                      # only if something new arrived

# 5. Commit and push the branch (not main)
git add <files>
git commit -m "What changed and why"
git push -u origin feat/short-description
```

Then open a pull request on GitHub from your branch into `main`.

## How a change reaches edu.otaga.in

```mermaid
flowchart TD
    A["Your computer<br/>git commit (saved only on your computer)"] -->|"git push the branch<br/>(your GitHub account, needs Write access)"| B["GitHub: OTaga2k25/EDUOTAGA<br/>branch feat/..., fix/... or docs/..."]
    B --> C["Pull request opened"]
    C --> D["Automatic checks<br/>GitHub Actions runs npm test (regression)<br/>Vercel builds a private preview"]
    D -->|"someone clicks Merge"| E["main branch"]
    E -->|"Vercel deploys, about 3 minutes"| F["edu.otaga.in is updated"]
```

1. **Commit:** saves the change on your computer only.
2. **Push the branch:** sends it to GitHub. Git signs in with your GitHub
   account (for example through Git Credential Manager), which must have
   Write access to this repo.
3. **Open a pull request** from the branch into `main`.
4. **Automatic checks** run on every pull request: the `regression` tests,
   and a Vercel preview build that only team members can open.
5. **Merge:** only this step changes `main`.
6. **Deploy:** Vercel sees the new `main` and updates edu.otaga.in.

Pushing a branch or opening a pull request never changes the live site.
Only a merge into `main` does.

## Branch names

| Prefix  | Use it for                                | Example                           |
| ------- | ----------------------------------------- | --------------------------------- |
| `feat/` | New experiments or features               | `feat/probability-lab`            |
| `fix/`  | Bug fixes, wording or science corrections | `fix/offline-threejs-and-wording` |
| `docs/` | Documentation only                        | `docs/contributing-workflow`      |

## Before you merge a pull request

- **Tests pass.** The `regression` check (`npm test`) is green on the pull
  request.
- **Preview works.** Open the Vercel preview link that the bot posts on the
  pull request and look at what changed.
- **Merging deploys.** Anything merged into `main` goes live on
  edu.otaga.in within a few minutes.
- **Clean up.** After merging, delete the branch on GitHub, then update
  your local `main` with `git checkout main && git pull --ff-only origin main`.

## More guides

- Adding an experiment: [`docs/adding-experiments.md`](docs/adding-experiments.md)
- How the apps fit together: [`docs/architecture.md`](docs/architecture.md)
