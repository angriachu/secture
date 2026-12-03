param([Parameter(Mandatory=$true)][string]$InputManifest)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path -Parent $PSScriptRoot
$assetDirectory = Join-Path $projectRoot 'dist/assets'
$items = Get-Content -LiteralPath $InputManifest -Raw -Encoding UTF8 | ConvertFrom-Json
$output = [ordered]@{}
$manifest = Join-Path $projectRoot 'generated-image-manifest.json'
if (Test-Path -LiteralPath $manifest) {
    $existing = Get-Content -LiteralPath $manifest -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($property in $existing.PSObject.Properties) {$output[$property.Name] = $property.Value}
}
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object {$_.MimeType -eq 'image/jpeg'}
foreach ($item in $items) {
    $sourceImage = [System.Drawing.Image]::FromFile($item.source)
    try {
        foreach ($size in @(1400, 640)) {
            $targetWidth = [Math]::Min($size, $sourceImage.Width)
            $targetHeight = [int][Math]::Round($sourceImage.Height * $targetWidth / $sourceImage.Width)
            $bitmap = New-Object System.Drawing.Bitmap($targetWidth, $targetHeight)
            $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
                $graphics.DrawImage($sourceImage, 0, 0, $targetWidth, $targetHeight)
                $suffix = if ($size -eq 640) {'-small'} else {''}
                $destination = Join-Path $assetDirectory ($item.key + $suffix + '.jpg')
                $parameters = New-Object System.Drawing.Imaging.EncoderParameters(1)
                $parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]85)
                try {$bitmap.Save($destination, $encoder, $parameters)} finally {$parameters.Dispose()}
                if ($size -eq 1400) {$fullWidth=$targetWidth; $fullHeight=$targetHeight}
            } finally {$graphics.Dispose(); $bitmap.Dispose()}
        }
        $output[$item.key] = [ordered]@{alt=$item.alt; width=$fullWidth; height=$fullHeight; extension='jpg'; generated=$true; prompt=$item.prompt; tool='built-in image_gen'}
    } finally {$sourceImage.Dispose()}
}
$manifest = Join-Path $projectRoot 'generated-image-manifest.json'
$output | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $manifest -Encoding UTF8
Write-Output ('Imported ' + $output.Count + ' generated service images with responsive variants.')
