$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$apiExe = Join-Path $repoRoot 'build\echo_api_server.exe'
if (-not (Test-Path -LiteralPath $apiExe)) {
  throw "Build the API first; expected executable at $apiExe"
}

$tempRoot = Join-Path ([IO.Path]::GetTempPath()) ("echo-history-contract-" + [guid]::NewGuid().ToString('N'))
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

try {
  New-Item -ItemType Directory -Force -Path $tempData | Out-Null
  Copy-Item -LiteralPath (Join-Path $repoRoot 'data\profiles.txt') -Destination $tempData
  Copy-Item -LiteralPath (Join-Path $repoRoot 'data\history.txt') -Destination $tempData

  $process = Start-EchoApi
  $scenarios = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/scenarios'
  if ($scenarios.scenarios.Count -ne 5) { throw "Expected five scenarios; got $($scenarios.scenarios.Count)." }
  $scenario = $scenarios.scenarios | Select-Object -First 1
  $adjustedDanger = if ($scenario.danger -lt 100) { $scenario.danger + 1 } else { $scenario.danger - 1 }
  $conditionPayload = @{ danger = $adjustedDanger } | ConvertTo-Json
  $updatedScenario = Invoke-RestMethod -Method Put -Uri "http://127.0.0.1:18080/api/scenarios/$($scenario.id)" -ContentType 'application/json' -Body $conditionPayload
  if ($updatedScenario.scenario.danger -ne $adjustedDanger) { throw 'Scenario condition changes were not applied to the API session.' }
  $resetScenarios = Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:18080/api/scenarios/reset'
  $resetScenario = $resetScenarios.scenarios | Where-Object { $_.id -eq $scenario.id } | Select-Object -First 1
  if ($resetScenario.danger -ne $scenario.danger) { throw 'Scenario reset did not restore the engine defaults.' }

  $profiles = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/profiles'
  $profile = $profiles.profiles | Select-Object -First 1
  $profileAnalysis = Invoke-RestMethod -Uri "http://127.0.0.1:18080/api/analysis/profile/$($profile.id)"
  if ($profileAnalysis.experienceImpact.Count -ne 5) { throw 'Experience impact analysis must include all five scenarios.' }
  $payload = @{ profileId = $profile.id; scenarioId = $scenario.id; saveToHistory = $true; saveReport = $false; enableVariation = $true; applyStateShift = $true } | ConvertTo-Json
  $simulation = Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:18080/api/simulate' -ContentType 'application/json' -Body $payload
  if (-not $simulation.enableVariation -or -not $simulation.stateShift) { throw 'Optional controlled noise or post-decision state shift was not applied.' }

  $profileBeforeButterfly = (Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/profiles').profiles | Where-Object { $_.id -eq $profile.id } | Select-Object -First 1
  $multiPayload = @{
    profileId = $profile.id; scenarioId = $scenario.id; saveToHistory = $false; saveReport = $false
    changes = @(@{ factor = 'fear'; value = 70 }, @{ factor = 'stress'; value = 25 })
  } | ConvertTo-Json -Depth 4
  $multiResult = Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:18080/api/simulate/butterfly' -ContentType 'application/json' -Body $multiPayload
  if ($multiResult.modifiedProfile.fear -ne 70 -or $multiResult.modifiedProfile.stress -ne 25 -or $multiResult.changedFactors.Count -ne 2) {
    throw 'Multi-factor Butterfly Effect did not apply both requested values.'
  }
  $profileAfterButterfly = (Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/profiles').profiles | Where-Object { $_.id -eq $profile.id } | Select-Object -First 1
  if ($profileBeforeButterfly.fear -ne $profileAfterButterfly.fear -or $profileBeforeButterfly.stress -ne $profileAfterButterfly.stress) {
    throw 'Butterfly Effect changed the stored profile.'
  }
  $benchmarkPayload = @{ benchmark = $true; saveToHistory = $false; saveReport = $false } | ConvertTo-Json
  $benchmark = Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:18080/api/simulate/butterfly' -ContentType 'application/json' -Body $benchmarkPayload
  if ($benchmark.changedFactors.Count -ne 2 -or $benchmark.scenario.id -ne 3) { throw 'PRD benchmark preset did not return its controlled pair.' }

  $beforeRestart = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/history'
  $saved = $beforeRestart.history | Select-Object -First 1
  if (-not $saved.simulationId -or -not $saved.hasScores -or $saved.actions.Count -ne 4) {
    throw 'A newly saved run must expose a unique simulation ID and all four engine action scores.'
  }
  $savedId = $saved.simulationId
  $savedScores = @($saved.actions | ForEach-Object { $_.score })
  $legacy = $beforeRestart.history | Where-Object { -not $_.hasScores } | Select-Object -First 1
  if (-not $legacy) { throw 'The legacy history fixture was not loaded as a record without score details.' }

  Stop-Process -Id $process.Id -Force
  Wait-Process -Id $process.Id -Timeout 10 -ErrorAction SilentlyContinue
  $process = Start-EchoApi
  $afterRestart = Invoke-RestMethod -Uri 'http://127.0.0.1:18080/api/history'
  $restored = $afterRestart.history | Where-Object { $_.simulationId -eq $savedId } | Select-Object -First 1
  if (-not $restored -or -not $restored.hasScores) { throw 'The saved score details were lost after restarting the API.' }
  $restoredScores = @($restored.actions | ForEach-Object { $_.score })
  if (($savedScores -join ',') -ne ($restoredScores -join ',')) { throw 'Saved engine scores changed after restarting the API.' }

  Write-Output 'PASS: five scenarios loaded/reset; experience tiers, variation, state shift, multi-factor and benchmark runs worked; new history IDs/scores survived restart; legacy rows had no invented scores.'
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
