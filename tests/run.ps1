# Runs the game's checks in headless Chrome or Edge.
#   .\tests\run.ps1                      rules and data checks
#   .\tests\run.ps1 "what=battles&n=5"   AI plays every campaign battle
#   .\tests\run.ps1 "what=conquest&turns=48"
param([string]$Query = 'what=unit', [int]$TimeoutSec = 540)
$browser = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Chrome or Edge is needed.' }
$page = 'file:///' + ((Join-Path $PSScriptRoot 'tests.html') -replace '\\', '/') + '?' + $Query
$tmp = Join-Path $env:TEMP ('samrajya_test_' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $tmp | Out-Null
$out = Join-Path $tmp 'out.txt'
$p = Start-Process $browser -ArgumentList '--headless=new', '--disable-gpu', '--no-first-run', "--user-data-dir=`"$tmp\profile`"", '--dump-dom', "`"$page`"" -RedirectStandardOutput $out -RedirectStandardError "$tmp\err.txt" -PassThru -WindowStyle Hidden
if (-not $p.WaitForExit($TimeoutSec * 1000)) { $p.Kill(); Write-Output 'TIMED OUT' }
$fs = New-Object IO.FileStream($out, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite); $rd = New-Object IO.StreamReader($fs, [Text.Encoding]::UTF8); $html = $rd.ReadToEnd(); $rd.Close()
if ($html -match '(?s)<pre id="out">(.*?)</pre>') { [Net.WebUtility]::HtmlDecode($Matches[1]) } else { $html.Substring(0, [Math]::Min(2000, $html.Length)) }
Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
