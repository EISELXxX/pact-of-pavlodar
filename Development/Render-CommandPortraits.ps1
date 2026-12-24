param(
    [string]$PlanFile = 'command-portraits.json',
    [string]$OutputFolder = 'game-portraits',
    [string]$PreviewPrefix = 'command-preview'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing
[Text.Encoding]::RegisterProvider([Text.CodePagesEncodingProvider]::Instance)
Add-Type -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class PactTga {
    public static void Save(Bitmap bitmap, string target) {
        var area = new Rectangle(0,0,bitmap.Width,bitmap.Height);
        var pixels = bitmap.LockBits(area, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        try {
            using (var file = new BinaryWriter(File.Create(target))) {
                file.Write(new byte[] {0,0,2,0,0,0,0,0,0,0,0,0});
                file.Write((ushort)bitmap.Width);
                file.Write((ushort)bitmap.Height);
                file.Write((byte)32);
                file.Write((byte)8);
                var row = new byte[bitmap.Width*4];
                for (int y=bitmap.Height-1; y>=0; --y) {
                    Marshal.Copy(IntPtr.Add(pixels.Scan0,y*pixels.Stride),row,0,row.Length);
                    file.Write(row);
                }
            }
        } finally { bitmap.UnlockBits(pixels); }
    }
}
'@ -ReferencedAssemblies @([Drawing.Bitmap].Assembly.Location,[Drawing.Rectangle].Assembly.Location,[System.IO.BinaryWriter].Assembly.Location,[System.Runtime.InteropServices.Marshal].Assembly.Location)

$working = Join-Path $PSScriptRoot 'portrait-selection'
$plan = Get-Content (Join-Path $working $PlanFile) -Raw -Encoding UTF8 | ConvertFrom-Json
$output = Join-Path $working $OutputFolder
New-Item -ItemType Directory -Path $output -Force | Out-Null
$zip = [IO.Compression.ZipFile]::Open($plan.archive,[IO.Compression.ZipArchiveMode]::Read,[Text.Encoding]::GetEncoding(866))
try {
    $images = @($zip.Entries | Where-Object { $_.Name -match '\.(jpg|jpeg|png)$' })
    $jobs = @($plan.jobs | Sort-Object photo)
    for ($page = 0; $page -lt [Math]::Ceiling($jobs.Count / 18); $page++) {
        $sheet = [Drawing.Bitmap]::new(1028,705)
        $layout = [Drawing.Graphics]::FromImage($sheet)
        $font = [Drawing.Font]::new('Segoe UI',12,[Drawing.FontStyle]::Bold)
        $layout.Clear([Drawing.Color]::FromArgb(24,35,47))
        try {
            for ($tile = 0; $tile -lt 18; $tile++) {
                $n = $page*18+$tile
                if ($n -ge $jobs.Count) { break }
                $job = $jobs[$n]
                $stream = $images[$job.photo-1].Open()
                try {
                    $original = [Drawing.Image]::FromStream($stream)
                    try {
                        $u,$v,$right,$bottom = $job.crop
                        if ($job.rotation -eq 90) {
                            $original.RotateFlip([Drawing.RotateFlipType]::Rotate90FlipNone)
                            $u,$v,$right,$bottom = (1-$bottom),$u,(1-$v),$right
                        }
                        $source = [Drawing.RectangleF]::new($u*$original.Width,$v*$original.Height,($right-$u)*$original.Width,($bottom-$v)*$original.Height)
                        foreach ($isSmall in @($false,$true)) {
                            $width = if ($isSmall) {65} else {156}
                            $height = if ($isSmall) {67} else {210}
                            $portrait = [Drawing.Bitmap]::new($width,$height,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
                            $graphics = [Drawing.Graphics]::FromImage($portrait)
                            try {
                                $graphics.Clear([Drawing.Color]::FromArgb(24,32,42))
                                $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                                $sample = $source
                                if ($isSmall -and $source.Height -gt $source.Width * 1.25) {
                                    $sample.Height = [single]($source.Width * 1.22)
                                }
                                $scale = [Math]::Min($width/$sample.Width,$height/$sample.Height)
                                $w = [single]($sample.Width*$scale)
                                $h = [single]($sample.Height*$scale)
                                $frame = [Drawing.RectangleF]::new(($width-$w)/2,($height-$h)/2,$w,$h)
                                $graphics.DrawImage($original,$frame,$sample,[Drawing.GraphicsUnit]::Pixel)
                            } finally { $graphics.Dispose() }
                            try {
                                $suffix = if ($isSmall) {'_small'} else {''}
                                [PactTga]::Save($portrait,(Join-Path $output ($job.base+$suffix+'.tga')))
                                if (!$isSmall) {
                                    $x = 10+169*($tile%6)
                                    $y = 6+232*[Math]::Floor($tile/6)
                                    $layout.DrawImageUnscaled($portrait,[int]$x,[int]$y)
                                    $layout.DrawString(('{0:D2}' -f $job.photo),$font,[Drawing.Brushes]::White,[single]$x,[single]($y+211))
                                }
                            } finally { $portrait.Dispose() }
                        }
                    } finally { $original.Dispose() }
                } finally { $stream.Dispose() }
            }
            $sheet.Save((Join-Path $working ($PreviewPrefix+'-'+($page+1)+'.jpg')),[Drawing.Imaging.ImageFormat]::Jpeg)
        } finally {
            $font.Dispose()
            $layout.Dispose()
            $sheet.Dispose()
        }
    }
    Write-Output "Rendered $($jobs.Count) large and small game portraits."
} finally { $zip.Dispose() }
