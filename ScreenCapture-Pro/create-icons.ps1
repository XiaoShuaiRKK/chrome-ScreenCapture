# create-icons.ps1 — 生成插件图标 PNG
# 使用 .NET 的 System.Drawing 在 PowerShell 中生成图标
# 运行: powershell -ExecutionPolicy Bypass -File create-icons.ps1

Add-Type -AssemblyName System.Drawing

function Create-Icon([int]$size, [string]$outputPath) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias

    # Background rounded rect
    $r = [int]($size * 0.18)
    $bgPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $bgPath.AddArc(0, 0, $r*2, $r*2, 180, 90)
    $bgPath.AddArc($size - $r*2, 0, $r*2, $r*2, 270, 90)
    $bgPath.AddArc($size - $r*2, $size - $r*2, $r*2, $r*2, 0, 90)
    $bgPath.AddArc(0, $size - $r*2, $r*2, $r*2, 90, 90)
    $bgPath.CloseFigure()

    $gradBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point($size, $size)),
        [System.Drawing.Color]::FromArgb(255, 79, 70, 229),
        [System.Drawing.Color]::FromArgb(255, 124, 58, 237)
    )
    $g.FillPath($gradBrush, $bgPath)

    # Camera body
    $cx = $size / 2; $cy = [int]($size * 0.48)
    $bw = [int]($size * 0.44); $bh = [int]($size * 0.32)
    $br = [int]($size * 0.04)

    $camPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $camPath.AddArc($cx - $bw/2, $cy - $bh/2, $br*2, $br*2, 180, 90)
    $camPath.AddArc($cx + $bw/2 - $br*2, $cy - $bh/2, $br*2, $br*2, 270, 90)
    $camPath.AddArc($cx + $bw/2 - $br*2, $cy + $bh/2 - $br*2, $br*2, $br*2, 0, 90)
    $camPath.AddArc($cx - $bw/2, $cy + $bh/2 - $br*2, $br*2, $br*2, 90, 90)
    $camPath.CloseFigure()

    $whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(242, 255, 255, 255))
    $g.FillPath($whiteBrush, $camPath)

    # Lens outer
    $lr = [int]($size * 0.12)
    $lensBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 79, 70, 229))
    $g.FillEllipse($lensBrush, ($cx - $lr), ($cy - $lr), ($lr*2), ($lr*2))

    # Lens inner
    $lr2 = [int]($lr * 0.65)
    $lens2Brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 124, 58, 237))
    $g.FillEllipse($lens2Brush, ($cx - $lr2), ($cy - $lr2), ($lr2*2), ($lr2*2))

    # Lens highlight
    $lr3 = [int]($lr * 0.18)
    $hlBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(128, 255, 255, 255))
    $g.FillEllipse($hlBrush, ([int]($cx - $lr*0.2) - $lr3), ([int]($cy - $lr*0.2) - $lr3), ($lr3*2), ($lr3*2))

    # Flash unit
    $fw = [int]($size * 0.16); $fh = [int]($size * 0.05)
    $flashBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(128, 255, 255, 255))
    $g.FillRectangle($flashBrush, ($cx - $fw/2), ($cy - $bh/2 - $fh - [int]($size*0.03)), $fw, $fh)

    # Save
    $bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
    Write-Host "Created $outputPath ($size x $size)"
}

Create-Icon 16 "icons\icon16.png"
Create-Icon 48 "icons\icon48.png"
Create-Icon 128 "icons\icon128.png"
Write-Host "`nAll icons created successfully!"
