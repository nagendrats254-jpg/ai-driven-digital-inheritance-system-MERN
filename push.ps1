Param(
  [string]$Branch = 'main'
)

$remote = 'git@github.com:nagendrats254-jpg/ai-driven-digital-inheritance-system-MERN.git'
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Error 'git is not installed or not in PATH'
  exit 1
}

if (-not (Test-Path -Path .git)) {
  git init
  Write-Host 'Initialized empty git repository'
}

git remote remove origin 2>$null; git remote add origin $remote
git add --all
try {
  git rev-parse --verify --quiet HEAD | Out-Null
  git commit -m 'chore: project snapshot' -ErrorAction SilentlyContinue
} catch {
  git commit -m 'chore: initial import' -ErrorAction SilentlyContinue
}

git branch -M $Branch
git push -u origin $Branch
Write-Host "Pushed to $remote (branch: $Branch)"
