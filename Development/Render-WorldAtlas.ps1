param([string]$BuildFolder = 'geography-user')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$folder = Join-Path $PSScriptRoot $BuildFolder
$data = Get-Content -LiteralPath (Join-Path $folder 'geography.json') -Raw | ConvertFrom-Json
$base = [Drawing.Image]::FromFile((Join-Path $folder 'physical-base.png'))
$mapTop = 94
$canvasImage = [Drawing.Bitmap]::new($base.Width, $base.Height + $mapTop + 76)
$canvas = [Drawing.Graphics]::FromImage($canvasImage)
$paper = [Drawing.Color]::FromArgb(18, 32, 43)
$white = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(237, 239, 229))
$gray = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(171, 196, 199))
$gold = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(245, 226, 164))
$title = [Drawing.Font]::new('Segoe UI', 42, [Drawing.FontStyle]::Bold, [Drawing.GraphicsUnit]::Pixel)
$regular = [Drawing.Font]::new('Segoe UI', 22, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
$family = [Drawing.FontFamily]::new('Segoe UI')
$outline = [Drawing.Pen]::new($paper, 5)
$outline.LineJoin = [Drawing.Drawing2D.LineJoin]::Round
$center = [Drawing.StringFormat]::new()
$center.Alignment = [Drawing.StringAlignment]::Center
$center.LineAlignment = [Drawing.StringAlignment]::Center
function Write-MapName {
    param([string]$Text, [float]$X, [float]$Y, [float]$Size)
    $shape = [Drawing.Drawing2D.GraphicsPath]::new()
    try {
        $pt = [Drawing.PointF]::new($X * $base.Width / 1774, $mapTop + $Y * $base.Height / 887)
        $shape.AddString($Text, $family, [int][Drawing.FontStyle]::Bold, $Size, $pt, $center)
        $canvas.DrawPath($outline, $shape)
        $canvas.FillPath($white, $shape)
    } finally { $shape.Dispose() }
}
try {
    $canvas.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $canvas.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $canvas.Clear($paper)
    $canvas.DrawString('PACT OF PAVLODAR', $title, $white, [Drawing.PointF]::new(34, 16))
    $canvas.DrawString('Физическая карта мира', $regular, $gray, [Drawing.PointF]::new(482, 41))
    $canvas.DrawString("$($data.rivers.Count) рек   ·   $($data.lakes.Count) новых озёр", $regular, $gray, [Drawing.PointF]::new(1995, 41))
    $canvas.DrawImageUnscaled($base, 0, $mapTop)
    Write-MapName 'Таёжный пояс Захара' 665 276 20
    Write-MapName 'Хребты Тёмного Ордена' 842 396 20
    Write-MapName 'Западные фьорды' 330 321 18
    Write-MapName 'Нурасыльская степь' 782 632 18
    Write-MapName 'Орумбаевский бассейн' 272 816 19
    Write-MapName 'Амбрельское нагорье' 1318 698 19
    Write-MapName 'Северные архипелаги' 999 83 18
    Write-MapName 'Центральное море' 1037 680 20
    $items = @(
        @('Равнины',132,155,100), @('Леса',74,121,84), @('Тайга',57,99,88),
        @('Тундра',151,163,148), @('Горы и снег',227,230,226), @('Степь',172,162,106),
        @('Сухие земли',201,170,114), @('Реки',57,147,170), @('Столицы',245,226,164)
    )
    $x = 37
    $footTop = $mapTop + $base.Height + 25
    foreach ($item in $items) {
        $swatch = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb($item[1],$item[2],$item[3]))
        try { $canvas.FillRectangle($swatch, $x, $footTop + 2, 23, 23) } finally { $swatch.Dispose() }
        $canvas.DrawString($item[0], $regular, $white, [Drawing.PointF]::new($x+31,$footTop-2))
        $x += 252
    }
    $canvasImage.Save((Join-Path $folder 'physical-atlas.png'), [Drawing.Imaging.ImageFormat]::Png)
} finally {
    foreach ($resource in @($center,$outline,$family,$regular,$title,$gold,$gray,$white,$canvas,$canvasImage,$base)){
        $resource.Dispose()
    }
}

