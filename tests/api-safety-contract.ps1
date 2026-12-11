$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$apiExe = Join-Path $repoRoot 'build\echo_api_server.exe'
if (-not (Test-Path -LiteralPath $apiExe)) {
  throw "Build the API first; expected executable at $apiExe"
}

$tempRoot = Join-Path ([IO.Path]::GetTempPath()) ("echo-api-safety-" + [guid]::NewGuid().ToString('N'))
$tempData = Join-Path $tempRoot 'data'
$process = $null

function Start-EchoApi {
  $started = Start-Process -FilePath $apiExe -WorkingDirectory $tempRoot -WindowStyle Hidden -PassThru
  for ($attempt = 0; $attempt -lt 40; $attempt++) {
    if ($started.HasExited) { throw "ECHO API exited during startup with code $($started.ExitCode)." }
    try {
      $health = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/health' -TimeoutSec 1
      if ($health.status -eq 'ok') { return $started }
    } catch { Start-Sleep -Milliseconds 250 }
  }
  Stop-Process -Id $started.Id -Force -ErrorAction SilentlyContinue
  throw 'ECHO API did not become ready on 127.0.0.1:18080.'
}

function Get-HttpStatus([scriptblock]$Request) {
  try {
    & $Request | Out-Null
    return 200
  } catch {
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
      return [int]$_.Exception.Response.StatusCode
    }
    throw
  }
}

try {
  New-Item -ItemType Directory -Force -Path $tempData | Out-Null
  Copy-Item -LiteralPath (Join-Path $repoRoot 'data\profiles.txt') -Destination $tempData
  Copy-Item -LiteralPath (Join-Path $repoRoot 'data\history.txt') -Destination $tempData

  $process = Start-EchoApi
  $unsafeBody = @{ type = 'custom'; prefix = '../escape'; content = 'should stay in reports' } | ConvertTo-Json
  $unsafeStatus = Get-HttpStatus { Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:18080/api/reports' -ContentType 'application/json' -Body $unsafeBody }
  if ($unsafeStatus -ne 400) { throw "Expected unsafe report prefix to return HTTP 400; got $unsafeStatus." }
  if (Test-Path -LiteralPath (Join-Path $tempData 'escape_001.txt')) {
    throw 'An unsafe report prefix wrote a file outside data/reports.'
  }

  $initialHistory = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/history'
  if ($initialHistory.history.Count -eq 0) { throw 'The history fixture must contain a row to check failed deletes.' }
  $beforeCount = $initialHistory.history.Count
  Remove-Item -LiteralPath (Join-Path $tempData 'history.txt') -Force
  New-Item -ItemType Directory -Path (Join-Path $tempData 'history.txt') | Out-Null

  $profiles = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/profiles'
  $scenarios = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/scenarios'
  $profile = $profiles.profiles | Select-Object -First 1
  $scenario = $scenarios.scenarios | Select-Object -First 1
  $payload = @{ profileId = $profile.id; scenarioId = $scenario.id; saveToHistory = $true; saveReport = $false } | ConvertTo-Json
  $saveStatus = Get-HttpStatus { Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:18080/api/simulate' -ContentType 'application/json' -Body $payload }
  if ($saveStatus -ne 500) { throw "Expected a failed history save to return HTTP 500; got $saveStatus." }
  $history = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/history'
  if ($history.history.Count -ne $beforeCount) { throw 'A failed history save changed in-memory history.' }

  $deleteIndex = $history.history[0].index
  $deleteStatus = Get-HttpStatus { Invoke-RestMethod -Method Delete -Uri "http://127.0.0.1:18080/api/history/$deleteIndex" }
  if ($deleteStatus -ne 500) { throw "Expected a failed history delete to return HTTP 500; got $deleteStatus." }
  $afterDelete = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/history'
  if ($afterDelete.history.Count -ne $beforeCount) { throw 'A failed history delete changed in-memory history.' }

  $clearStatus = Get-HttpStatus { Invoke-RestMethod -Method Delete -Uri 'http://127.0.0.1:18080/api/history' }
  if ($clearStatus -ne 500) { throw "Expected a failed history clear to return HTTP 500; got $clearStatus." }
  $afterClear = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/history'
  if ($afterClear.history.Count -ne $beforeCount) { throw 'A failed history clear changed in-memory history.' }

  Write-Output 'PASS: unsafe report prefixes were rejected; failed history saves, deletes, and clears returned errors without changing in-memory history.'
} finally {
  if ($process -and -not $process.HasExited) {
    Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    Wait-Process -Id $process.Id -Timeout 10 -ErrorAction SilentlyContinue
  }
  $tempBase = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
  $resolvedTempRoot = [IO.Path]::GetFullPath($tempRoot)
  if ($resolvedTempRoot.StartsWith($tempBase, [StringComparison]::OrdinalIgnoreCase)) {
    Remove-Item -LiteralPath $resolvedTempRoot -Recurse -Force -ErrorAction SilentlyContinue
  }
}
