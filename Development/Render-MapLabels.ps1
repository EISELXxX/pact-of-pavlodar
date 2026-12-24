param([string]$BuildFolder = 'alpha-user')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$alpha = Join-Path $PSScriptRoot $BuildFolder
$metadata = Get-Content -LiteralPath (Join-Path $alpha 'politics.json') -Raw | ConvertFrom-Json

$labelPositions = @{
    QDN = @(374, 354); QZK = @(610, 353); QAD = @(309, 540); QMK = @(467, 593)
    QIM = @(247, 774); QAR = @(600, 738); QRS = @(672, 511); QNR = @(785, 629)
    QOT = @(840, 414); QAB = @(1040, 451); QMD = @(1110, 249)
    QTS = @(1300, 282); QNS = @(1301, 486); QLP = @(1494, 455); QDV = @(1204, 663)
}
$shadow = [Drawing.Pen]::new([Drawing.Color]::FromArgb(210, 19, 31, 44), 3.7)
$shadow.LineJoin = [Drawing.Drawing2D.LineJoin]::Round
$font = [Drawing.FontFamily]::new('Segoe UI')
$blue = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(23, 77, 162))
$light = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(248, 244, 233))
$ink = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(177, 211, 224))
$backdrop = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(225, 15, 40, 57))
$format = [Drawing.StringFormat]::new()
$format.Alignment = [Drawing.StringAlignment]::Center
$format.LineAlignment = [Drawing.StringAlignment]::Center
function Draw-OutlinedLabel {
    param($Canvas, [string]$Text, [float]$X, [float]$Y, [float]$Size)
    $outline = [Drawing.Drawing2D.GraphicsPath]::new()
    try {
        $outline.AddString($Text, $font, [int][Drawing.FontStyle]::Bold, $Size, [Drawing.PointF]::new($X, $Y), $format)
        $Canvas.DrawPath($shadow, $outline)
        $Canvas.FillPath($light, $outline)
    } finally {
        $outline.Dispose()
    }
}

try {
    foreach ($variant in @('politics', 'provinces')) {
        $base = [Drawing.Image]::FromFile((Join-Path $alpha "$variant-base.png"))
        $bitmap = [Drawing.Bitmap]::new($base.Width, $base.Height, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $canvas = [Drawing.Graphics]::FromImage($bitmap)
        $titleFont = [Drawing.Font]::new('Segoe UI', 20, [Drawing.FontStyle]::Bold, [Drawing.GraphicsUnit]::Pixel)
        $captionFont = [Drawing.Font]::new('Segoe UI', 13, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
        try {
            $canvas.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
            $canvas.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
            $canvas.DrawImageUnscaled($base, 0, 0)
            foreach ($country in $metadata.countries) {
                $x = ($country.capital.x + 0.5) * $bitmap.Width / $metadata.width
                $y = ($country.capital.y + 0.5) * $bitmap.Height / $metadata.height
                $canvas.FillEllipse($light, [float]($x - 6), [float]($y - 6), 12, 12)
                $canvas.FillEllipse($blue, [float]($x - 4), [float]($y - 4), 8, 8)
                if ($variant -eq 'politics') {
                    $lx, $ly = $labelPositions[$country.tag]
                    $labels = @{
                        QDN = "Данияльская Демократическая`nКонфедерация"
                        QZK = "Захарский-новосибирский`nимпериал"
                        QAD = "Четвертый`nадамский рейх"
                        QMK = "Максимильянская`nимперия"
                        QIM = "Орумбаевское`nКоролевство"
                        QAR = "Арманско-Сериковское`nшахство"
                        QRS = "Улано-Расульско-Жангирская`nуния"
                        QNR = "Нурасыльское`nханство"
                        QOT = "Орден тёмных`nтхэквондистов"
                        QMD = "Мадьярское`nгосударство"
                        QTS = "Академический`nсоюз № 39"
                        QNS = "Республика`nДевятой школы"
                        QLP = "Консорциум`n«Лидер Плюс»"
                        QDV = "Корейско-Амбрельная`nИмперия"
                    }
                    $name = if ($labels.ContainsKey($country.tag)) { $labels[$country.tag] } else { $country.name }
                    $size = if ($country.tag -in @('QRS', 'QDN')) { 14 } else { 16 }
                    Draw-OutlinedLabel -Canvas $canvas -Text $name -X ($lx * $bitmap.Width / $metadata.sourceWidth) -Y ($ly * $bitmap.Height / $metadata.sourceHeight) -Size $size
                }
            }
            $canvas.FillRectangle($backdrop, 21, 20, 345, 67)
            $canvas.DrawString('PACT OF PAVLODAR', $titleFont, $light, [Drawing.PointF]::new(34, 27))
            $caption = if ($variant -eq 'politics') { 'Политическая карта · 15 стран · ● столицы' } else { 'Провинции и области · ● столицы' }
            $canvas.DrawString($caption, $captionFont, $ink, [Drawing.PointF]::new(34, 55))
            $bitmap.Save((Join-Path $alpha "$variant-preview.png"), [Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $titleFont.Dispose()
            $captionFont.Dispose()
            $canvas.Dispose()
            $bitmap.Dispose()
            $base.Dispose()
        }
    }
} finally {
    foreach ($object in @($shadow, $font, $blue, $light, $ink, $backdrop, $format)) { $object.Dispose() }
}


