<#
  Makes web-sized copies of the images (PNG/JPG) in public/assets:
    public/assets/opt/<path>-sm.jpg   up to 800px wide  (cards, thumbnails, previews)
    public/assets/opt/<path>-lg.jpg   up to 1600px wide (full-screen lightbox)
    public/assets/opt/logo-96.png / logo-256.png  (logo, keeps transparency)
  The site loads these (see src/data/media.js); the original PNGs stay as source files.
  Uses only the imaging library built into Windows, nothing to install.
  Re-run after adding or replacing images; unchanged images are skipped.

  Usage (from the project folder):
    powershell -ExecutionPolicy Bypass -File scripts/optimize-images.ps1
#>
param([int]$Quality = 82)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = (Resolve-Path (Join-Path $PSScriptRoot '..\public\assets')).Path
$out = Join-Path $root 'opt'

$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$jpegParams = New-Object System.Drawing.Imaging.EncoderParameters 1
$jpegParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$Quality)

function Save-Scaled([System.Drawing.Image]$img, [string]$dest, [int]$maxWidth, [bool]$asPng) {
  $scale = [Math]::Min(1.0, $maxWidth / $img.Width)
  $w = [int][Math]::Round($img.Width * $scale)
  $h = [int][Math]::Round($img.Height * $scale)
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  if (-not $asPng) { $g.Clear([System.Drawing.Color]::White) } # JPEG has no transparency
  $attrs = New-Object System.Drawing.Imaging.ImageAttributes
  $attrs.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY) # no dark fringe at the edges
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), 0, 0, $img.Width, $img.Height, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
  New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
  if ($asPng) { $bmp.Save($dest, [System.Drawing.Imaging.ImageFormat]::Png) }
  else { $bmp.Save($dest, $jpeg, $jpegParams) }
  $attrs.Dispose(); $g.Dispose(); $bmp.Dispose()
}

function Test-Fresh([string]$source, [string[]]$outputs) {
  $srcTime = (Get-Item -LiteralPath $source).LastWriteTimeUtc
  foreach ($o in $outputs) {
    if (-not (Test-Path -LiteralPath $o)) { return $false }
    if ((Get-Item -LiteralPath $o).LastWriteTimeUtc -lt $srcTime) { return $false }
  }
  return $true
}

$made = 0; $skipped = 0; $before = 0; $after = 0
Get-ChildItem -LiteralPath $root -Recurse -File |
  Where-Object { $_.Extension -match '^\.(png|jpe?g)$' -and -not $_.FullName.StartsWith($out) -and $_.Name -notlike 'ChatGPT*' } |
  ForEach-Object {
    $rel = $_.FullName.Substring($root.Length + 1) -replace '\.(png|jpe?g)$', ''
    if ($rel -eq 'logo') {
      $targets = @((Join-Path $out 'logo-96.png'), (Join-Path $out 'logo-256.png'))
    } else {
      $targets = @((Join-Path $out "$rel-sm.jpg"), (Join-Path $out "$rel-lg.jpg"))
    }
    if (Test-Fresh $_.FullName $targets) { $skipped++; return }

    $img = [System.Drawing.Image]::FromFile($_.FullName)
    try {
      if ($rel -eq 'logo') {
        Save-Scaled $img $targets[0] 96 $true
        Save-Scaled $img $targets[1] 256 $true
      } else {
        Save-Scaled $img $targets[0] 800 $false
        Save-Scaled $img $targets[1] 1600 $false
      }
    } finally { $img.Dispose() }

    $made++
    $before += $_.Length
    $after += ($targets | ForEach-Object { (Get-Item -LiteralPath $_).Length } | Measure-Object -Sum).Sum
    Write-Host ("{0,-44} {1,6:N0} KB -> {2,5:N0} KB (both sizes)" -f $rel, ($_.Length / 1KB), (($targets | ForEach-Object { (Get-Item -LiteralPath $_).Length } | Measure-Object -Sum).Sum / 1KB))
  }

Write-Host ("Done: {0} made, {1} already up to date. {2:N1} MB of originals -> {3:N1} MB of web images." -f $made, $skipped, ($before / 1MB), ($after / 1MB))
