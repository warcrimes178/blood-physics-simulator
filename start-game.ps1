param(
    [int]$Port = 8080,
    [switch]$OpenBrowser
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()

$Url = "http://localhost:$Port/"
Write-Host ""
Write-Host "=================================================" -ForegroundColor Red
Write-Host "  BLOOD PHYSICS 3D - Local Dev Server Running" -ForegroundColor White
Write-Host "  Open in browser: $Url" -ForegroundColor Green
Write-Host "  Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host "=================================================" -ForegroundColor Red
Write-Host ""

if ($OpenBrowser) {
    Start-Process $Url
}

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".mjs"  = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
}

try {
    while ($true) {
        if (-not $Listener.Pending()) {
            Start-Sleep -Milliseconds 15
            continue
        }
        $Client = $Listener.AcceptTcpClient()
        try {
            $Stream = $Client.GetStream()
            $Stream.ReadTimeout = 2000
            $Reader = New-Object System.IO.StreamReader($Stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
            $ReqLine = $Reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($ReqLine)) {
                $Client.Close()
                continue
            }

            # Drain remaining request headers
            while ($true) {
                $Line = $Reader.ReadLine()
                if ([string]::IsNullOrEmpty($Line)) { break }
            }

            $Parts = $ReqLine.Split(' ')
            $RawTarget = if ($Parts.Length -ge 2) { $Parts[1] } else { "/" }
            $PathOnly = $RawTarget.Split('?')[0].TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($PathOnly)) {
                $PathOnly = "index.html"
            }
            $PathOnly = [System.Uri]::UnescapeDataString($PathOnly)
            $SafeRelPath = $PathOnly.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $SafeRelPath))

            if ($FullPath.StartsWith($Root) -and (Test-Path $FullPath -PathType Leaf)) {
                $Ext = [System.IO.Path]::GetExtension($FullPath).ToLower()
                $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
                $Body = [System.IO.File]::ReadAllBytes($FullPath)
                $Header = "HTTP/1.1 200 OK`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
                $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
                $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
                $Stream.Write($Body, 0, $Body.Length)
            } else {
                $Body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $PathOnly")
                $Header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
                $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
                $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
                $Stream.Write($Body, 0, $Body.Length)
            }
            $Stream.Flush()
        } catch {
            # Ignore abrupt client disconnects
        } finally {
            $Client.Close()
        }
    }
} finally {
    $Listener.Stop()
}
