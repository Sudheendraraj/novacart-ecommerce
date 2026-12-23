# Publish NovaCart to the existing GitHub repository

This release is a separate clean source snapshot. The original archive and remote Git history are not modified. Do not push before checking past credential exposure.

## 1. Preview locally
Extract the project. In PowerShell inside the extracted NovaCart folder:
```powershell
cd frontend
npm ci
npm run dev
```
Open the terminal's localhost URL. The labelled demo requires no MongoDB.

## 2. Publish without another unrelated-history merge
Use a **fresh clone** in a separate folder, not your existing working copy. In PowerShell:
```powershell
cd "$HOME\Desktop"
git clone https://github.com/Sudheendraraj/ecommerce-platform.git ecommerce-platform-github
cd ecommerce-platform-github
git status
git branch --show-current
git branch -a
git log --all --oneline -- backend/.env frontend/.env .env
```
If the log lists real environment files, rotate the affected passwords, JWT signing secrets and other credentials, review all remote branches/history and remediate before publishing. Do not print secret values. A path-only check is not a complete secret scan; review source and history using a secret scanning tool.

After confirming the current branch is the intended default branch (normally main), that the clone is clean, and that the original folders are safely retained:
```powershell
# Only in the NEW clone: remove its tracked old snapshot, keeping Git history.
git rm -r -- .
# Adjust this source path to the exact extracted NovaCart folder.
Copy-Item "$HOME\Downloads\NovaCart\*" -Destination . -Recurse -Force
# Ensure dotfiles/dot folders are present after copying.
Get-ChildItem -Force
git add -A
git status
git diff --cached --stat
git ls-files | Where-Object { $_ -match '(^|/)(node_modules|dist)(/|$)|(^|/)\.env($|\.)' }
```
Verify the only env files are examples and no node_modules or dist files are tracked. Review the staged content and ensure README, backend, frontend, screenshots and CI are present, along with .gitignore and .github/workflows. Then:
```powershell
git commit -m "Polish NovaCart MERN portfolio with demo, secure order rules and tests"
git push -u origin HEAD
```
Do not force-push. If the remote default branch or local files differ, stop and review before continuing. No credentials are needed for the public demo.

## 3. Vercel
Import the repository on Vercel and choose frontend as the root directory. Framework Vite; install npm ci; build npm run build; output dist. Leave VITE_MODE unset or set demo. Deployment itself was not attempted.

## 4. Repository presentation
Name: ecommerce-platform

Description: NovaCart — a MERN e-commerce portfolio with product browsing, cart, demo checkout, JWT authentication, order management, admin analytics and automated tests.

Topics: react nodejs express mongodb mongoose mern-stack ecommerce full-stack javascript vite rest-api jwt portfolio github-actions

Add the final deployed demo URL to the repository Website field after checking it. Pin the repo on your GitHub profile and update the project card in your personal portfolio.
