param(
    [string]$GameDirectory = 'D:\SteamLibrary\steamapps\common\Hearts of Iron IV',
    [switch]$Network,
    [switch]$DebugMode,
    [switch]$Verification
)
$ErrorActionPreference = 'Stop'
$game = Join-Path $GameDirectory 'hoi4.exe'
if (!(Test-Path -LiteralPath $game -PathType Leaf)) { throw "HOI4 executable not found at $game" }
if (Get-Process hoi4,dowser -ErrorAction SilentlyContinue) { throw 'Close HOI4 and the Paradox launcher before starting the editor.' }
$root = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Paradox Interactive\Hearts of Iron IV'
$profile = Join-Path $root 'dlc_load.json'
$campaign = Join-Path $root 'mod\pact_nations.mod'
$addon = Join-Path $root 'mod\pact_dev_editor.mod'
$addonRoot = Join-Path $PSScriptRoot 'dev-editor'
$modName = 'PACT OF PAVLODAR - Dev Editor'
$enabled = @('mod/pact_nations.mod','mod/pact_dev_editor.mod')
if ($Network) {
    $addon = Join-Path $root 'mod\pact_pavlodar_mp.mod'
    $addonRoot = Join-Path $PSScriptRoot 'network-user\mod\pact_pavlodar_mp'
    $modName = 'PACT OF PAVLODAR - Match Director'
    $enabled = @('mod/pact_pavlodar_mp.mod')
    if ($Verification) {
        $addon = Join-Path $root 'mod\pact_pavlodar_local_check.mod'
        $enabled = @('mod/pact_pavlodar_local_check.mod')
    }
} elseif (!(Test-Path -LiteralPath $campaign -PathType Leaf)) {
    throw "The registered PACT OF PAVLODAR module is missing at $campaign"
}
$backup = Join-Path $PSScriptRoot 'dev-editor-profile.backup.json'
if (Test-Path -LiteralPath $backup) { throw "A previous editor session has a saved launcher profile at $backup" }
$profileExisted = Test-Path -LiteralPath $profile
$original = if ($profileExisted) { [IO.File]::ReadAllText($profile) } else { '{"enabled_mods":[],"disabled_dlcs":[]}' }
$oldDlc = ($original | ConvertFrom-Json).disabled_dlcs
$next = ConvertTo-Json -Compress @{enabled_mods=$enabled;disabled_dlcs=@($oldDlc)}
$descriptor = [IO.File]::ReadAllText((Join-Path $addonRoot 'descriptor.mod'))
$descriptor += 'path="' + $addonRoot.Replace('\','/') + '"' + [Environment]::NewLine
if (Test-Path -LiteralPath $addon) {
    $previousDescriptor = [IO.File]::ReadAllText($addon)
    $expectedPath = 'path="' + $addonRoot.Replace('\','/') + '"'
    if (!($previousDescriptor -split '\r?\n' -contains $expectedPath) -or
        !($previousDescriptor -split '\r?\n' -contains ('name="' + $modName + '"'))) {
        throw "A different editor is already registered at $addon"
    }
}
[IO.File]::WriteAllText($addon,$descriptor)
if ($profileExisted) { [IO.File]::Copy($profile,$backup) }
try {
    [IO.File]::WriteAllText($profile,$next)
    $launch = @{FilePath=$game; WorkingDirectory=$GameDirectory; PassThru=$true}
    if (!$Network -or $DebugMode) { $launch.ArgumentList = '-debug' }
    Write-Output "$modName is active."
    $process = Start-Process @launch
    Write-Output "HOI4 process $($process.Id)"
    Wait-Process -Id $process.Id -ErrorAction SilentlyContinue
} finally {
    if ((Test-Path -LiteralPath $profile) -and [IO.File]::ReadAllText($profile) -eq $next) {
        if ($profileExisted) {
            [IO.File]::Copy($backup,$profile,$true)
            Remove-Item -LiteralPath $backup
        } else { Remove-Item -LiteralPath $profile }
    } elseif ($profileExisted) {
        Write-Warning "The profile changed during the session. The original is saved at $backup"
    }
}
