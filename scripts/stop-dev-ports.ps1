$ports = @(5000, 5173)
$workspacePath = (Resolve-Path ".").Path
$targetProcessIds = New-Object System.Collections.Generic.HashSet[int]
$stopped = @()

foreach ($process in Get-CimInstance Win32_Process -ErrorAction SilentlyContinue) {
  if ($process.Name -ne "node.exe" -or -not $process.CommandLine) {
    continue
  }

  $commandLine = $process.CommandLine

  if (
    $commandLine.Contains($workspacePath) -or
    $commandLine.Contains("concurrently.js") -or
    $commandLine.Contains("nodemon.js") -or
    $commandLine.Contains("vite.js") -or
    $commandLine.Contains("--workspace server run dev") -or
    $commandLine.Contains("--workspace client run dev") -or
    $commandLine.Contains("--workspace server run start") -or
    $commandLine.Contains(" src/server.js")
  ) {
    [void]$targetProcessIds.Add([int]$process.ProcessId)
  }
}

foreach ($port in $ports) {
  $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique

  foreach ($processId in $connections) {
    [void]$targetProcessIds.Add([int]$processId)
  }
}

foreach ($processId in $targetProcessIds) {
  $process = Get-Process -Id $processId -ErrorAction SilentlyContinue

  if (-not $process) {
    continue
  }

  if ($process.ProcessName -ne "node") {
    Write-Host "Skipping non-node process $($process.ProcessName) (PID $processId)."
    continue
  }

  try {
    Stop-Process -Id $processId -Force -ErrorAction Stop
    $stopped += "Stopped node PID $processId"
  } catch {
    Write-Host "Could not stop node PID ${processId}: $($_.Exception.Message)"
  }
}

if ($stopped.Count -eq 0) {
  Write-Host "No stale node listeners found on dev ports."
} else {
  $stopped | ForEach-Object { Write-Host $_ }
}
