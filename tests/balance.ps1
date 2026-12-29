# Finds fair army sizes for the campaign battles by letting the AI play both chairs, then writes js/data/balance.js
#   .\tests\balance.ps1                     every battle          -Id 'pala,hydaspes'   only these campaigns or battles, the rest keep their values
param([int]$N = 14, [double]$Cap = 0.45, [string]$Id = '', [int]$Parts = 8)
$inv = [Globalization.CultureInfo]::InvariantCulture; $file = Join-Path (Split-Path $PSScriptRoot) 'js\data\balance.js'
$out = powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\par.ps1" "what=balance&n=$N$(if ($Id) { "&id=$Id" })" $Parts
$rows = @($out | Where-Object { $_ -match '^BAL (\S+) (\S+) (\d+)' } | ForEach-Object { $null = $_ -match '^BAL (\S+) (\S+) (\d+)'; $v = [Math]::Max(-$Cap, [Math]::Min($Cap, [double]::Parse($Matches[2], $inv))); [pscustomobject]@{ id = $Matches[1]; v = $v; r = $Matches[3] } })
$out | Where-Object { $_ -match 'ERROR|FAIL [1-9]|TIMED OUT' }
if (-not $rows.Count -or (-not $Id -and $rows.Count -lt 84)) { "only $($rows.Count) battles answered, file not changed"; exit 1 }
$all = @{}; if ($Id) { [regex]::Matches([IO.File]::ReadAllText($file), '(\w+): (-?[\d.]+)') | ForEach-Object { $all[$_.Groups[1].Value] = [double]::Parse($_.Groups[2].Value, $inv) } }
$rows | ForEach-Object { $all[$_.id] = $_.v }
$body = ($all.Keys | Sort-Object | ForEach-Object { $_ + ': ' + $all[$_].ToString('0.##', $inv) }) -join ', '
$js = "/* Written by tests/balance.ps1. Positive: the enemy fields that share fewer troops. Negative: the player does. */`nwindow.SAM.BAL = { $body };`n"
[IO.File]::WriteAllText($file, $js)
$rows | Sort-Object id | ForEach-Object { "$($_.id) $($_.v) $($_.r)%" }
"wrote $($rows.Count) battles; hard to balance: " + (($rows | Where-Object { [int]$_.r -lt 25 -or [int]$_.r -gt 75 } | ForEach-Object { "$($_.id) $($_.v) $($_.r)%" }) -join ', ')