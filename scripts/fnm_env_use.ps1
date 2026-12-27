#requires -Version 7.0

if ($env:FNM_MULTISHELL_PATH -and $env:FNM_MULTISHELL_PATH -in ($env:PATH -split [IO.Path]::PathSeparator)) {
    echo "already fnm used"
    node -v
} else {
    fnm env | Out-String | Invoke-Expression

    Push-Location (Split-Path -Parent $PSScriptRoot)
    try { fnm use } finally { Pop-Location }
}
