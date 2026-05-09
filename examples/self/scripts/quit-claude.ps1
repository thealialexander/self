$ErrorActionPreference = "Stop"

$appName = "Claude"
$processes = @(Get-Process -Name $appName -ErrorAction SilentlyContinue)

if (-not $processes) {
  Write-Error "$appName is not running or the process name is unavailable."
}

foreach ($process in $processes) {
  if ($process.MainWindowHandle -ne 0) {
    $null = $process.CloseMainWindow()
  }
}

Start-Sleep -Seconds 3
$remaining = @(Get-Process -Name $appName -ErrorAction SilentlyContinue)

if ($remaining) {
  $remaining | Stop-Process -Force
  Start-Sleep -Seconds 1
}

if (Get-Process -Name $appName -ErrorAction SilentlyContinue) {
  Write-Error "$appName is still running after quit attempts."
}

Write-Output "$appName closed."
