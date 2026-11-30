$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$pluginName = 'com.ulanzi.obsrecordingtimer.ulanziPlugin'
$source = Join-Path $projectRoot $pluginName
$output = Join-Path $projectRoot 'dist'
New-Item -ItemType Directory -Force -Path $output | Out-Null
$archive = Join-Path $output 'OBS-Recording-Timer-1.1.0.zip'
Compress-Archive -LiteralPath $source -DestinationPath $archive -Force
Copy-Item -LiteralPath (Join-Path $projectRoot 'scripts/install.ps1') -Destination $output -Force
Write-Output "Package created: $archive"
