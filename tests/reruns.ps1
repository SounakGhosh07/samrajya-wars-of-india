# Plays every conquest start again and again with the computer on every side, then rebuilds js/data/reruns.js.
#   .\tests\reruns.ps1            21 games a start, 7 at a time, about an hour. Stop it whenever you like: the next run goes on where it stopped.
#   After changing the rules, start with an empty -Runs folder, or old games will be counted with the new ones.
param([int]$Games = 21, [int]$Pool = 7, [string]$Runs = "$env:TEMP\samrajya_reruns", [string]$Out = "$(Split-Path $PSScriptRoot)\js\data\reruns.js")
New-Item -ItemType Directory -Force $Runs | Out-Null; $q = New-Object Collections.Queue; $live = @()
foreach ($k in 0..($Games - 1)) { foreach ($p in 0..5) { $f = "$Runs\r${k}_$p.txt"; if (-not ((Test-Path $f) -and (Select-String -Path $f -Pattern '^PASS 8  ?FAIL 0' -Quiet))) { $q.Enqueue(@($k, $p, $f)) } } }
"batches to play: $($q.Count)"
while ($q.Count -or $live.Count) {
  while ($q.Count -and $live.Count -lt $Pool) { $x = $q.Dequeue(); $live += Start-Process powershell -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSScriptRoot\run.ps1`"", "`"what=rerun&runs=$($x[0]),$($x[0]+1)&part=$($x[1])/6`"", '-TimeoutSec', '1500' -RedirectStandardOutput $x[2] -WindowStyle Hidden -PassThru }
  Start-Sleep 2; $live = @($live | Where-Object { -not $_.HasExited })
}
$bad = @(Get-ChildItem "$Runs\r*_*.txt" | Where-Object { -not (Select-String -Path $_.FullName -Pattern '^PASS 8  ?FAIL 0' -Quiet) }); if ($bad) { "unfinished or failed: $($bad.Name -join ', '). Run this again."; return }

$by = @{}; $tot = 0; $inv = [Globalization.CultureInfo]::InvariantCulture
foreach ($f in Get-ChildItem $Runs -Filter r*_*.txt) { foreach ($l in [IO.File]::ReadAllLines($f.FullName)) { if ($l.StartsWith('RUN ')) { $r = $l.Substring(4) | ConvertFrom-Json; if (-not $by[$r.e]) { $by[$r.e] = @() }; $by[$r.e] += $r; $tot++ } } }
$sb = New-Object Text.StringBuilder; [void]$sb.Append("/* Made by tests/reruns.ps1: every start played by the computer alone, six years a game. For each power: land at the end in hundredths of a percent, times it came first, times it was wiped out. c is the town by town record of one typical game. */`nwindow.SAM.RERUN = { n: $tot, e: {")
$first = $true
foreach ($e in ($by.Keys | Sort-Object)) {
  $L = $by[$e]; $n = $L.Count; $p = [ordered]@{}; $win = @{}
  foreach ($r in $L) { $all = ($r.own | Measure-Object -Sum).Sum; $win[$r.win]++; for ($i = 0; $i -lt $r.f.Count; $i++) { $k = $r.f[$i]; if ($k -eq 'local') { continue }; if (-not $p.Contains($k)) { $p[$k] = @(0.0, 0, 0) }; $p[$k][0] += 10000.0 * $r.own[$i] / $all / $n; if ($r.win -eq $k) { $p[$k][1]++ }; if ($r.own[$i] -eq 0) { $p[$k][2]++ } } }
  # the typical game: won by the most frequent winner, with a middling share of the land
  $top = ($win.GetEnumerator() | Sort-Object { -$_.Value }, Name | Select-Object -First 1).Name
  $c = @($L | Where-Object { $_.win -eq $top } | Sort-Object { $_.own[[array]::IndexOf($_.f, $top)] }, k); $s = $c[[int][Math]::Floor($c.Count / 2)]
  if (-not $first) { [void]$sb.Append(',') }; $first = $false
  [void]$sb.Append("`n  ${e}: { n: $n, t: $($s.t), p: {" + (($p.Keys | ForEach-Object { "$($_):[" + [Math]::Round($p[$_][0]).ToString($inv) + ",$($p[$_][1]),$($p[$_][2])]" }) -join ',') + "}, f: '" + ($s.f -join ' ') + "', c: { s: [" + ($s.c.s -join ',') + "], t: $($s.c.t), d: [" + ($s.c.d -join ',') + '] } }')
}
[void]$sb.Append("`n} };`n"); [IO.File]::WriteAllText($Out, $sb.ToString(), (New-Object Text.UTF8Encoding $false)); "$tot games, $($by.Count) starts, $([int]((Get-Item $Out).Length / 1KB)) KB"
