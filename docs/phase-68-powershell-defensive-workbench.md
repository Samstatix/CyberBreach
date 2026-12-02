# Phase 68 — PowerShell Defensive Workbench

## Learning goal
Introduce common PowerShell inspection commands used by Windows administrators and defenders without running real commands or scripts.

## Command set
- Get-ComputerInfo: establish host and operating-system context.
- Get-LocalUser: inspect local account inventory.
- Get-LocalGroupMember -Group "Administrators": review privileged membership.
- Get-Service: inspect service state.
- Get-NetFirewallProfile: review firewall profiles.
- Get-MpComputerStatus: inspect Microsoft Defender status.
- Get-WinEvent -LogName Security -MaxEvents 10: review synthetic event records.
- Get-ExecutionPolicy: understand script execution policy.
- Get-Help: consult the training command reference.

## Safety
The simulator matches exact allow-listed command strings and returns fixed training output. It never invokes PowerShell, a shell, a process runner, scripts, pipelines or arbitrary input.

## Assessment
Unit tests validate command allow-list coverage, case/whitespace handling, synthetic output and rejection of unapproved command input.
