# Drives the real interface in headless Chrome.  .\tests\ui.ps1            all checks, side by side
#   .\tests\ui.ps1 "test=conquest&part=0/6"     one share     -W 390 -H 844 for a phone     -Shot x.png saves a picture
#   A conquest share plays two of the 48 starts for five turns each. Add &pick=2 to play other powers, or &f=bengal for one of your choice.
#   Each browser draws in 3D, so only -AtOnce of them run together. -Only 'conquest&part=[345]' keeps the shares that match.
param([string]$One = '', [int]$W = 1440, [int]$H = 900, [int]$TimeoutSec = 170, [string]$Shot = '', [int]$AtOnce = 4, [string]$Only = '')
if (-not $One) {
  $list = @("test=look", "test=talk", "test=keys") + @(0..4 | ForEach-Object { "test=history&part=$_/5" }) + @(0..5 | ForEach-Object { "test=menus&part=$_/6" }) + (0..13 | ForEach-Object { "test=battles&part=$_/14" }) + (0..3 | ForEach-Object { "test=tactics&part=$_/4" }) + (0..3 | ForEach-Object { "test=play&part=$_/4" }) + (0..23 | ForEach-Object { "test=conquest&part=$_/24" })
  if ($Only) { $list = @($list | Where-Object { $_ -match $Only }) }
  $wait = New-Object Collections.Queue (, $list); $run = @()
  while ($wait.Count -or $run.Count) {
    while ($wait.Count -and $run.Count -lt $AtOnce) { $run += Start-Job -ArgumentList $PSCommandPath, $wait.Dequeue(), $W, $H, $TimeoutSec -ScriptBlock { param($f, $q, $w, $h, $t) "== $q"; powershell -NoProfile -ExecutionPolicy Bypass -File $f $q -W $w -H $h -TimeoutSec $t } }
    $done = @($run | Where-Object { $_.State -ne 'Running' -and $_.State -ne 'NotStarted' }); foreach ($j in $done) { Receive-Job $j; Remove-Job $j }; $run = @($run | Where-Object { $done -notcontains $_ }); Start-Sleep -Milliseconds 300
  }
  return
}
$browser = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$page = 'file:///' + ((Join-Path (Split-Path $PSScriptRoot) 'index.html') -replace '\\', '/') + '#' + $One
$tmp = Join-Path $env:TEMP ('samrajya_ui_' + [guid]::NewGuid().ToString('N')); New-Item -ItemType Directory $tmp | Out-Null; $port = Get-Random -Minimum 20000 -Maximum 60000
# The page runs in real time. We ask Chrome for its text over the debugging port until it says DONE.
$p = Start-Process $browser -ArgumentList '--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', "--window-size=$W,$H", "--remote-debugging-port=$port", '--remote-allow-origins=*', "--user-data-dir=`"$tmp\profile`"", "`"$(if ($W -lt 700) { 'about:blank' } else { $page })`"" -RedirectStandardError "$tmp\err.txt" -PassThru -WindowStyle Hidden
try {
  $ws = $null; $t0 = Get-Date
  while (-not $ws -and ((Get-Date) - $t0).TotalSeconds -lt 20) { Start-Sleep -Milliseconds 250; try { $ws = ((Invoke-RestMethod "http://127.0.0.1:$port/json" -TimeoutSec 3) | Where-Object { $_.type -eq 'page' } | Select-Object -First 1).webSocketDebuggerUrl } catch { } }
  if (-not $ws) { 'could not reach the browser'; return }
  $c = New-Object Net.WebSockets.ClientWebSocket; $ct = [Threading.CancellationToken]::None; $c.ConnectAsync([Uri]$ws, $ct).Wait()
  $buf = New-Object byte[] 1048576; $script:n = 0; $txt = ''
  function Send-Cdp($method, $params) { $script:n++; $m = [Text.Encoding]::UTF8.GetBytes((@{ id = $script:n; method = $method; params = $params } | ConvertTo-Json -Depth 5 -Compress)); $c.SendAsync((New-Object ArraySegment[byte] (, $m)), 'Text', $true, $ct).Wait(); $sb = New-Object Text.StringBuilder; do { $r = $c.ReceiveAsync((New-Object ArraySegment[byte] (, $buf)), $ct).Result; [void]$sb.Append([Text.Encoding]::UTF8.GetString($buf, 0, $r.Count)) } while (-not $r.EndOfMessage); ($sb.ToString() | ConvertFrom-Json).result }
  if ($W -lt 700) { [void](Send-Cdp 'Emulation.setDeviceMetricsOverride' @{ width = $W; height = $H; deviceScaleFactor = 1; mobile = $true }); [void](Send-Cdp 'Page.navigate' @{ url = $page }); Start-Sleep -Milliseconds 600 }
  while (((Get-Date) - $t0).TotalSeconds -lt $TimeoutSec) {
    $txt = (Send-Cdp 'Runtime.evaluate' @{ expression = '(document.getElementById("out")||{}).textContent||""'; returnByValue = $true }).result.value; if ($txt -match 'DONE') { break }; Start-Sleep -Milliseconds 400
  }
  if ($Shot) { [IO.File]::WriteAllBytes($Shot, [Convert]::FromBase64String((Send-Cdp 'Page.captureScreenshot' @{ format = 'png' }).data)); "saved $Shot $([int]((Get-Date) - $t0).TotalSeconds) s" }
  $txt; if ($txt -notmatch 'DONE') { 'TIMED OUT' }
} finally { if (-not $p.HasExited) { $p.Kill(); $p.WaitForExit(5000) | Out-Null }; Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue }
