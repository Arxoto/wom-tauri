#requires -Version 7.0

. "$PSScriptRoot/fnm_env_use.ps1"

Push-Location $RepoRoot
try {
    echo 'add `<script src="http://localhost:port"></script>` in index.html `<head>`'
    pnpm react-devtools
}
finally {
    Pop-Location
}
