# Screenshot helper: shot.ps1 <url-with-query> <out.png> [w] [h] [ms]
param([string]$Url, [string]$Out, [int]$W = 1600, [int]$H = 900, [int]$Ms = 4000)
$c = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"; $prof = Join-Path $env:TEMP ('samshot_' + [guid]::NewGuid().ToString('N'))
$p = Start-Process $c -ArgumentList '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', "--user-data-dir=`"$prof`"", "--window-size=$W,$H", "--virtual-time-budget=$Ms", "--screenshot=`"$Out`"", "`"$Url`"" -PassThru -WindowStyle Hidden -RedirectStandardError "$Out.err"
if (-not $p.WaitForExit(60000)) { $p.Kill(); 'timeout' }
Remove-Item -Recurse -Force $prof, "$Out.err" -ErrorAction SilentlyContinue
if (Test-Path $Out) { "$Out $((Get-Item $Out).Length)" } else { 'no picture' }
