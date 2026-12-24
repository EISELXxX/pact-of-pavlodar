param([switch]$SkipArchive)
$ErrorActionPreference = 'Stop'
$base = Join-Path $PSScriptRoot 'campaign-user/mod/pact_nations'
$overlay = Join-Path $PSScriptRoot 'network-editor-overlay'
$package = Join-Path $PSScriptRoot 'network-user/mod'
$target = Join-Path $package 'pact_pavlodar_mp'
$guide = Join-Path $PSScriptRoot 'PACT-Match-Director-Guide.md'

node (Join-Path $PSScriptRoot 'build-dev-editor.cjs') --network
if ($LASTEXITCODE -ne 0) { throw 'Editor generation failed' }

New-Item -ItemType Directory -Path $target -Force | Out-Null
$copyPlan = @{}
foreach ($location in @($base,$overlay)) {
    foreach ($piece in Get-ChildItem -File -Recurse -LiteralPath $location) {
        $relative = [IO.Path]::GetRelativePath($location,$piece.FullName)
        if ($copyPlan.ContainsKey($relative)) { throw "Two files would overwrite $relative" }
        $copyPlan[$relative] = $piece.FullName
    }
}
foreach ($entry in $copyPlan.GetEnumerator()) {
    $path = Join-Path $target $entry.Key
    New-Item -ItemType Directory -Path (Split-Path -Parent $path) -Force | Out-Null
    Copy-Item -LiteralPath $entry.Value -Destination $path -Force
}
$descriptor = [IO.File]::ReadAllText((Join-Path $target 'descriptor.mod'))
$descriptor = $descriptor -replace '(?m)^name="[^"]+"', 'name="PACT OF PAVLODAR - Match Director"'
$descriptor = $descriptor -replace '(?m)^version="[^"]+"', 'version="0.13.4"'
[IO.File]::WriteAllText((Join-Path $target 'descriptor.mod'),$descriptor)
[IO.File]::WriteAllText((Join-Path $package 'pact_pavlodar_mp.mod'),
    ($descriptor.TrimEnd()+[Environment]::NewLine+'path="'+$target.Replace('\','/')+'"'+[Environment]::NewLine))

$guard = Get-Content (Join-Path $target 'common/scripted_triggers/pact_director_access.txt') -Raw
$gui = Get-Content (Join-Path $target 'common/scripted_guis/pact_dev_workspace.txt') -Raw
$rules = Get-Content (Join-Path $target 'common/game_rules/pact_director_access.txt') -Raw
if ($guard -notmatch 'tag = QDV' -or $guard -notmatch 'is_ai = no' -or $guard -notmatch 'option = PACT_DIRECTOR_QDV') {
    throw 'Director access must be restricted to a human QDV player with the lobby rule enabled'
}
if ($gui -match 'is_debug = yes' -or $gui -notmatch 'ROOT = \{ pact_director_can_use = yes') {
    throw 'Invalid access check in the map picker'
}
if ($rules -notmatch 'default = \{ name = PACT_DIRECTOR_OFF') {
    throw 'The director rule must default to disabled'
}
if (!$SkipArchive){
    & (Join-Path $PSScriptRoot 'Build-MultiplayerPackage.ps1') -Source $target -ModFolder pact_pavlodar_mp -Title 'PACT-OF-PAVLODAR-v0.13.4-Match-Director' -GuidePath $guide
}
