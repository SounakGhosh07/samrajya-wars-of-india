# Packs the persona files into js\data\personas.js, which the game reads when index.html is opened straight from the folder.
# Run it after editing a persona:  powershell -ExecutionPolicy Bypass -File personas\pack.ps1      -Check only says whether the pack is up to date.
param([switch]$Check)
$out = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\js\data\personas.js')); $utf8 = New-Object Text.UTF8Encoding $false
$rows = foreach ($f in Get-ChildItem -LiteralPath $PSScriptRoot -Filter *.md | Sort-Object Name) {
  $t = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8) -replace "`r", '' -replace '(?ms)^## Data\n.*?(?=^## |\z)', ''
  '"' + $f.BaseName + '":"' + $t.Trim().Replace('\', '\\').Replace('"', '\"').Replace("`t", ' ').Replace("`n", '\n') + '"'
}
$new = "/* Made by personas\pack.ps1 from the files in personas\. Edit those, not this. */`nwindow.SAM.PERSONAS = {`n" + ($rows -join ",`n") + "`n};`n"
$same = (Test-Path -LiteralPath $out) -and [IO.File]::ReadAllText($out, [Text.Encoding]::UTF8) -ceq $new
if ($Check) { if ($same) { 'personas.js is up to date' } else { 'personas.js is out of date: run personas\pack.ps1'; exit 1 }; return }
if (-not $same) { [IO.File]::WriteAllText($out, $new, $utf8) }; "$(@($rows).Count) personas packed"
