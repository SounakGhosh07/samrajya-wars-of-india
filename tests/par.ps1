# Runs several shares of a job at once.  .\tests\par.ps1 "what=balance&n=14" 4
param([string]$Query = 'what=battles&n=8', [int]$Parts = 4)
$jobs = 0..($Parts - 1) | ForEach-Object { Start-Job -ArgumentList "$PSScriptRoot\run.ps1", "$Query&part=$_/$Parts" -ScriptBlock { param($f, $q) powershell -NoProfile -ExecutionPolicy Bypass -File $f $q } }
$jobs | Wait-Job | Receive-Job; $jobs | Remove-Job
