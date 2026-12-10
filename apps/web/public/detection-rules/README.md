# CyberBreach Detection Engineering Pack

Original training rules authored for defensive learning. They are experimental examples, not production-ready detections and not a substitute for local telemetry validation.

## Sigma rules
- sigma/windows-powershell-encoded-command.yml
- sigma/windows-rundll32-user-writable.yml
- sigma/windows-service-installation.yml
- sigma/web-sensitive-file-probe.yml
- sigma/aws-s3-policy-change.yml

Validate syntax and convert rules with the official Sigma CLI and backend plugins. Example commands:

    sigma check sigma/windows-powershell-encoded-command.yml
    sigma convert -t splunk -p sysmon sigma/windows-powershell-encoded-command.yml

Backend field mappings matter. The webserver rule uses W3C-style field names such as cs-uri-stem; map your actual Apache/Nginx/ingestion schema before use. CloudTrail API calls must be enriched with errorCode/result status to distinguish denied attempts from successful changes.

## YARA rules
- yara/cyberbreach-benign-marker.yar
- yara/cyberbreach-training-archive.yar

These rules match only the included harmless text fixtures. They are not malware signatures. Example commands:

    yara yara/cyberbreach-benign-marker.yar fixtures/training_marker.txt
    yara yara/cyberbreach-training-archive.yar fixtures/training_archive.txt

## Operational guidance
- Start in test mode; measure true/false positives against representative benign telemetry.
- Tune for your event source, field mapping, platform version and normal administration patterns.
- Keep a rule owner, version, change note, review date and rollback plan.
- A rule match is a lead for triage, not proof of malicious activity.
- Use only telemetry you are authorised to collect and analyse.
- Sigma and YARA are external projects; check their current licences and documentation. These original examples are not copied from SigmaHQ or other third-party rule repositories.
