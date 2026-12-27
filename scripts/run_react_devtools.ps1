#requires -Version 7.0

. "$PSScriptRoot/fnm_env_use.ps1"

Write-Output 'add `<script src="http://localhost:port"></script>` in index.html `<head>`'
pnpm react-devtools
