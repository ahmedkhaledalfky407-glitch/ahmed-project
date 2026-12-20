# خادم محلي بسيط للتجربة بدون Node أو Python
# التشغيل: powershell -ExecutionPolicy Bypass -File serve.ps1
$root = (Resolve-Path (Join-Path $PSScriptRoot '.')).Path
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add('http://localhost:8123/')
$listener.Start()
Write-Host "Serving $root at http://localhost:8123/"

function Get-ContentType([string]$path) {
  if ($path -match '\.css$')  { return 'text/css; charset=utf-8' }
  if ($path -match '\.js$')   { return 'application/javascript; charset=utf-8' }
  if ($path -match '\.html$') { return 'text/html; charset=utf-8' }
  if ($path -match '\.svg$')  { return 'image/svg+xml' }
  return 'application/octet-stream'
}

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $relative = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
  if ([string]::IsNullOrWhiteSpace($relative)) { $relative = 'index.html' }
  $full = Join-Path $root ($relative -replace '/', '\')

  if ((Test-Path -LiteralPath $full) -and -not (Get-Item -LiteralPath $full).PSIsContainer) {
    $bytes = [System.IO.File]::ReadAllBytes($full)
    $context.Response.ContentType = Get-ContentType $full
    $context.Response.ContentLength64 = $bytes.Length
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $context.Response.StatusCode = 404
    $msg = [Text.Encoding]::UTF8.GetBytes('Not found')
    $context.Response.ContentLength64 = $msg.Length
    $context.Response.OutputStream.Write($msg, 0, $msg.Length)
  }
  $context.Response.Close()
}
