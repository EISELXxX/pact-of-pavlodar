param(
    [string]$Source = (Join-Path $PSScriptRoot 'campaign-user/mod/pact_nations'),
    [string]$ModFolder = 'pact_nations',
    [string]$Title = 'PACT-OF-PAVLODAR-v0.12.0-Multiplayer-Test',
    [string]$GuidePath
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$source = (Resolve-Path -LiteralPath $Source).Path
if ($ModFolder -notmatch '^[a-z0-9_]+$') { throw "Invalid mod folder name: $ModFolder" }
$release = Join-Path (Split-Path -Parent $PSScriptRoot) 'Releases'
$descriptor = Get-Content (Join-Path $source 'descriptor.mod') -Raw
$archive = Join-Path $release ($title + '.zip')
$tempArchive = Join-Path $release ($title + '.building.zip')
$instructions = @'
PACT OF PAVLODAR · Сетевая альфа 0.12.0

В сборке обновлённая карта, мировые кризисы и перемешанные штабы пяти стран.

УСТАНОВКА
1. Закройте HOI4 и лаунчер Paradox.
2. Откройте папку «Документы» в Проводнике. В ней перейдите в Paradox Interactive\Hearts of Iron IV.
3. Если в папке mod уже есть pact_nations и pact_nations.mod, перенесите старую папку и старый файл в резервную папку за пределами mod. Так в сборке не останутся файлы от прошлой версии.
4. Распакуйте папку mod из архива в Hearts of Iron IV. Внутри mod должны оказаться pact_nations.mod и папка pact_nations. Файл descriptor.mod лежит внутри pact_nations.
5. В лаунчере создайте отдельный набор модов, включите в нём только PACT OF PAVLODAR - Nations и запустите игру. Все игроки используют один и тот же ZIP и одну версию HOI4. Сборка предназначена для ветки 1.20.

ПЕРВАЯ СЕТЕВАЯ ПРОБА
1. Сравните версию и контрольную сумму в главном меню HOI4. Они должны совпасть у всех.
2. Хост открывает «Сетевая игра», создаёт лобби с паролем и запускает новую кампанию. Для первой партии рассчитаны Давид, Даниял, Имран, Мадияр и Адам.
3. Сначала сыграйте 15–20 минут. Проверьте ход времени, решения, армейские штабы и повторное подключение после сохранения. Длинную кампанию начинайте с той же сборки, если проба прошла.

Если контрольные суммы отличаются, всем следует сверить версию игры, оставить один мод и заново установить его из общего ZIP без наложения файлов поверх старой версии.

Этот архив проверен на целостность. Сетевая партия с друзьями ещё не проверена.
'@
if ($GuidePath) { $instructions = Get-Content -LiteralPath $GuidePath -Encoding UTF8 -Raw }

New-Item -ItemType Directory -Path $release -Force | Out-Null
if (Test-Path -LiteralPath $tempArchive) { throw "Staging archive exists at $tempArchive" }
$payload = @(Get-ChildItem -LiteralPath $source -File -Recurse | Sort-Object FullName)
$expected = @{}
$zip = [IO.Compression.ZipFile]::Open($tempArchive,[IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($file in $payload) {
        $relative = [IO.Path]::GetRelativePath($source,$file.FullName).Replace('\','/')
        $entryName = 'mod/' + $ModFolder + '/' + $relative
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$entryName,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
        $expected[$entryName] = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
    }
    foreach ($item in @(
        @{Name="mod/$ModFolder.mod"; Text=($descriptor.TrimEnd() + [Environment]::NewLine + 'path="mod/' + $ModFolder + '"' + [Environment]::NewLine)},
        @{Name='УСТАНОВКА.txt'; Text=$instructions}
    )) {
        $entry = $zip.CreateEntry($item.Name)
        $writer = [IO.StreamWriter]::new($entry.Open(),[Text.UTF8Encoding]::new($false))
        try { $writer.Write($item.Text) } finally { $writer.Dispose() }
    }
} finally { $zip.Dispose() }

$zip = [IO.Compression.ZipFile]::OpenRead($tempArchive)
try {
    if ($zip.Entries.Count -ne $expected.Count + 2) { throw 'Unexpected number of files in the archive' }
    foreach ($name in $expected.Keys) {
        $entry = $zip.GetEntry($name)
        if (!$entry) { throw "Missing archive entry $name" }
        $stream = $entry.Open()
        try { $hash = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash } finally { $stream.Dispose() }
        if ($hash -ne $expected[$name]) { throw "Archive hash mismatch for $name" }
    }
    $reader = [IO.StreamReader]::new($zip.GetEntry("mod/$ModFolder.mod").Open())
    try {
        $portableDescriptor = $reader.ReadToEnd()
        if (($portableDescriptor -split '\r?\n') -notcontains ('path="mod/' + $ModFolder + '"')) { throw 'Portable descriptor has an invalid path' }
    } finally { $reader.Dispose() }
} finally { $zip.Dispose() }

Move-Item -LiteralPath $tempArchive -Destination $archive -Force
$file = Get-Item -LiteralPath $archive
Write-Output "Verified $($payload.Count) game files, the portable descriptor and installation guide."
Write-Output "$($file.FullName) ($([Math]::Round($file.Length/1MB,1)) MiB)"
