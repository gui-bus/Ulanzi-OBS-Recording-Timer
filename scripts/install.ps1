param([string]$PluginsPath = (Join-Path $env:APPDATA 'Ulanzi/UlanziDeck/Plugins'))
$ErrorActionPreference = 'Stop'
$pluginName = 'com.ulanzi.obsrecordingtimer.ulanziPlugin'
$projectRoot = Split-Path -Parent $PSScriptRoot
$source = Join-Path $projectRoot $pluginName
if (-not (Test-Path -LiteralPath $source)) {
    $archive = Join-Path $PSScriptRoot 'OBS-Recording-Timer-1.0.0.zip'
    if (-not (Test-Path -LiteralPath $archive)) { throw 'Não foi encontrada a pasta do plugin nem o pacote ZIP.' }
    $staging = Join-Path $env:TEMP ('obs-recording-timer-' + [guid]::NewGuid())
    Expand-Archive -LiteralPath $archive -DestinationPath $staging
    $source = Join-Path $staging $pluginName
}
if (-not (Test-Path -LiteralPath $PluginsPath)) { throw "Pasta do Ulanzi Studio não encontrada: $PluginsPath" }
$target = Join-Path $PluginsPath $pluginName
if (Test-Path -LiteralPath $target) {
    $backup = "$target.backup-$(Get-Date -Format yyyyMMdd-HHmmss)"
    Copy-Item -LiteralPath $target -Destination $backup -Recurse
}
New-Item -ItemType Directory -Force -Path $target | Out-Null
Get-ChildItem -LiteralPath $source | Copy-Item -Destination $target -Recurse -Force
Write-Output "Plugin instalado em $target. Reinicie o Ulanzi Studio e arraste 'Tempo de gravação' para um botão vazio."
