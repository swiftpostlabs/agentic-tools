# Start a Claude Code host or session on Windows from SSH: in the desktop session, with no window,
# through a one-off scheduled task that is deleted once the process runs (the process keeps running).
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File start-hidden.ps1 -Dir C:\path\to\folder `
#     -Command claude-work -Arguments "rc --spawn=same-dir --name 'project[work/pc]'" -Match "--name project[work/pc]"
#
# -Match is text the started process's command line contains (Windows strips the quotes, so leave
# them out); the script waits up to 30 s for it. -LogOutput writes the output to %TEMP%\<Log>.log:
# use it only for an rc host, because without a console `--resume` runs non-interactively and exits.
param(
  [Parameter(Mandatory)][string]$Dir,
  [Parameter(Mandatory)][string]$Command,
  [Parameter(Mandatory)][string]$Arguments,
  [Parameter(Mandatory)][string]$Match,
  [string]$Log = 'claude-start',
  [switch]$LogOutput
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $Dir)) { throw "no folder $Dir" }
$logFile = Join-Path $env:TEMP "$Log.log"
# The profile's command is a function in $PROFILE, so the inner pwsh loads the profile.
$inner = "Remove-Item Env:CLAUDECODE,Env:CLAUDE_CODE_ENTRYPOINT,Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue; " +
  "Set-Location '$Dir'; $Command $Arguments" + $(if ($LogOutput) { " *> '$logFile'" } else { '' })
$enc = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($inner))
$pwsh = (Get-Command pwsh).Source
$task = "claude-start-$Log"
$action = New-ScheduledTaskAction -Execute 'conhost.exe' -Argument "--headless `"$pwsh`" -NoLogo -EncodedCommand $enc"
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive
# Without -ExecutionTimeLimit 0 the task, and the session with it, stops after three days.
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit 0 -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName $task -Action $action -Principal $principal -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName $task
$found = $null
foreach ($i in 1..30) {
  Start-Sleep 1
  # .Contains, not -like: -like reads the brackets in session names as a wildcard set.
  $found = Get-CimInstance Win32_Process -Filter "Name='claude.exe'" |
    Where-Object { $_.CommandLine -and $_.CommandLine.Contains($Match) }
  if ($found) { break }
}
Unregister-ScheduledTask -TaskName $task -Confirm:$false
if ($found) { "started pid $($found.ProcessId -join ','): $Match" } else { throw "no process matching '$Match' within 30 s" }
