Add-Type -AssemblyName System.Drawing

function Generate-KashFlowIcon {
    param(
        [int]$Size,
        [string]$OutputPath
    )

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    # Background gradient: Apple Blue
    $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
    $topColor = [System.Drawing.ColorTranslator]::FromHtml('#007aff')
    $botColor = [System.Drawing.ColorTranslator]::FromHtml('#0055d6')
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $topColor, $botColor, 90.0)
    $g.FillRectangle($brush, $rect)
    $brush.Dispose()

    # Subtle inner border/highlight (Apple style)
    $borderWidth = [float][Math]::Max(1.0, $Size * 0.015)
    $innerPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(45, 255, 255, 255), $borderWidth)
    $inset = [float]($Size * 0.01)
    $dim = [float]($Size - ($inset * 2.0))
    $g.DrawRectangle($innerPen, $inset, $inset, $dim, $dim)
    $innerPen.Dispose()

    # KashFlow signature: 3 rounded vertical bars (ChartNoAxesColumn)
    $pad = $Size * 0.22
    $innerSize = $Size - ($pad * 2.0)
    $strokeWidth = [float]($innerSize * (2.8 / 24.0))
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, $strokeWidth)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    # Coordinates mapped from viewBox 0 0 24 24
    # Bar 1: (5, 21) to (5, 15)
    $x1 = [float]($pad + ($innerSize * (5.0 / 24.0)))
    $y1_b = [float]($pad + ($innerSize * (20.5 / 24.0)))
    $y1_t = [float]($pad + ($innerSize * (15.0 / 24.0)))
    $g.DrawLine($pen, $x1, $y1_b, $x1, $y1_t)

    # Bar 2: (12, 21) to (12, 3.5)
    $x2 = [float]($pad + ($innerSize * (12.0 / 24.0)))
    $y2_b = [float]($pad + ($innerSize * (20.5 / 24.0)))
    $y2_t = [float]($pad + ($innerSize * (4.0 / 24.0)))
    $g.DrawLine($pen, $x2, $y2_b, $x2, $y2_t)

    # Bar 3: (19, 21) to (19, 9.5)
    $x3 = [float]($pad + ($innerSize * (19.0 / 24.0)))
    $y3_b = [float]($pad + ($innerSize * (20.5 / 24.0)))
    $y3_t = [float]($pad + ($innerSize * (9.5 / 24.0)))
    $g.DrawLine($pen, $x3, $y3_b, $x3, $y3_t)

    $pen.Dispose()
    $g.Dispose()

    $dir = Split-Path $OutputPath
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Generated $OutputPath ($Size x $Size)"
}

Generate-KashFlowIcon -Size 180 -OutputPath "public/icons/apple-touch-icon.png"
Generate-KashFlowIcon -Size 192 -OutputPath "public/icons/icon-192x192.png"
Generate-KashFlowIcon -Size 512 -OutputPath "public/icons/icon-512x512.png"
Generate-KashFlowIcon -Size 512 -OutputPath "public/icons/icon-maskable-512x512.png"
Copy-Item "public/icons/apple-touch-icon.png" "public/apple-touch-icon.png" -Force
