param(
    [Parameter(Mandatory)]
    [string]$GameDirectory,
    [switch]$DebugMode,
    [switch]$Political,
    [switch]$Geography,
    [switch]$Refined,
    [switch]$Nations,
    [string]$BuildDirectory
)
$ErrorActionPreference = 'Stop'
$gameExe = Join-Path (Resolve-Path -LiteralPath $GameDirectory).Path 'hoi4.exe'
if (!(Test-Path -LiteralPath $gameExe -PathType Leaf)) {
    throw 'Select the Hearts of Iron IV installation directory containing hoi4.exe.'
}
if (Get-Process -Name hoi4,dowser -ErrorAction SilentlyContinue) {
    throw 'Close the game and its launcher before running the map test.'
}
if (@($Political,$Geography,$Refined,$Nations).Where({ $_ }).Count -gt 1) { throw 'Choose one test build.' }
$buildFolder = if ($Nations) { 'nations-user' } elseif ($Refined) { 'refined-user' } elseif ($Geography) { 'geography-user' } elseif ($Political) { 'alpha-user' } else { 'map-test-user' }
if ($Nations -and (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'scenic-user/mod/pact_nations.mod') -PathType Leaf)) {
    $buildFolder = 'scenic-user'
}
if ($Nations -and (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'campaign-user/mod/pact_nations.mod') -PathType Leaf)) {
    $buildFolder = 'campaign-user'
}
$descriptorName = if ($Nations) { 'pact_nations.mod' } elseif ($Refined) { 'pact_refined.mod' } elseif ($Geography) { 'pact_geography.mod' } elseif ($Political) { 'pact_political_draft.mod' } else { 'pact_map_test.mod' }
$testRoot = Join-Path $PSScriptRoot $buildFolder
if ($BuildDirectory) {
    if (!$Nations) { throw 'Use -Nations when specifying a campaign build directory.' }
    $testRoot = (Resolve-Path -LiteralPath $BuildDirectory).Path
}
$documents = [Environment]::GetFolderPath('MyDocuments')
$profileRoot = Join-Path $documents 'Paradox Interactive/Hearts of Iron IV'
if (!(Test-Path -LiteralPath $profileRoot -PathType Container)) {
    throw 'Start the base game once to create its Documents directory.'
}
$launcherProfile = Join-Path $profileRoot 'dlc_load.json'
$registeredMod = Join-Path $profileRoot "mod/$descriptorName"
if (Test-Path -LiteralPath $registeredMod) {
    throw "The test descriptor already exists at $registeredMod."
}
$original = $null
if (Test-Path -LiteralPath $launcherProfile) {
    $original = [IO.File]::ReadAllBytes($launcherProfile)
}
$testProfile = Join-Path $testRoot 'dlc_load.json'
$testDescriptor = Join-Path $testRoot "mod/$descriptorName"
$profileHash = (Get-FileHash -LiteralPath $testProfile).Hash
$descriptorHash = (Get-FileHash -LiteralPath $testDescriptor).Hash
$recovery = Join-Path $PSScriptRoot 'launcher-profile.launch-backup.json'
if (Test-Path -LiteralPath $recovery) {
    throw "An earlier test left a recovery copy at $recovery."
}
if ($null -ne $original) { [IO.File]::WriteAllBytes($recovery, [byte[]]$original) }
$registered = $false
try {
    New-Item -ItemType Directory -Force (Split-Path -Parent $registeredMod) | Out-Null
    Copy-Item -LiteralPath $testDescriptor -Destination $registeredMod
    $registered = $true
    Copy-Item -LiteralPath $testProfile -Destination $launcherProfile -Force
    $launch = @{ FilePath = $gameExe; WorkingDirectory = (Split-Path -Parent $gameExe); PassThru = $true }
    if ($DebugMode) { $launch.ArgumentList = '-debug' }
    $gameProcess = Start-Process @launch
    Wait-Process -Id $gameProcess.Id -ErrorAction SilentlyContinue
} finally {
    if ((Test-Path -LiteralPath $launcherProfile) -and (Get-FileHash -LiteralPath $launcherProfile).Hash -eq $profileHash) {
        if ($null -ne $original) {
            [IO.File]::WriteAllBytes($launcherProfile, $original)
            Remove-Item -LiteralPath $recovery
        } else {
            Remove-Item -LiteralPath $launcherProfile
        }
    } elseif (Test-Path -LiteralPath $recovery) {
        Write-Warning "The launcher profile changed during the test. The original is saved in $recovery."
    }
    if ($registered -and (Test-Path -LiteralPath $registeredMod) -and
        (Get-FileHash -LiteralPath $registeredMod).Hash -eq $descriptorHash) {
        Remove-Item -LiteralPath $registeredMod
    }
}

