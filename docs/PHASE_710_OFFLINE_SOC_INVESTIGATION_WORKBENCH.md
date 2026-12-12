# Phase 710 — Offline SOC Investigation Workbench

## Goal

Turn public security data and learning references into a practical investigation workflow. The workbench runs entirely in the learner's browser and does not send pasted event data to CyberBreach or an enrichment service.

## Capabilities

- Accepts JSON arrays, an `events` JSON envelope, newline-delimited JSON and CSV with headers.
- Normalises common timestamp, severity, event type, source/destination, user, host and message field names, including nested Elastic Common Schema-style fields and case-insensitive CSV headers.
- Provides severity counts, event search/filter, a chronological timeline and pattern-based IOC extraction.
- Recognises IPv4 addresses, modern and country-code domains, and MD5/SHA-1/SHA-256 hash strings.
- Leaves numeric severity codes unclassified unless a source-specific mapping is supplied, avoiding incorrect assumptions across different logging formats. Displayed network indicators are defanged to reduce accidental navigation.
- Provides an editable case title and analyst notes.
- Exports a JSON case report with event summary, indicators, timeline and limitations.

## Resource and dataset expansion

Added recent public research sources from the York University Behaviour-Centric Cybersecurity Center:
- Multi-Source IoT APT Detection Dataset (2026)
- Controller Area Network Intrusion Detection Dataset (2026)
- Enterprise Network Intrusion Detection Dataset (2026)
- Multi-Source Malware Network, Memory and Log Dataset (2026)

Added the WitFoo Precinct6 SOC research dataset, including its large-scale and smaller companion dataset variants. The publisher describes 114+ million labelled events and provenance graphs and provides versioned dataset documentation. The dataset catalogue links to the publisher's dataset card and records licence and handling notes.

## Safety limits

- Input is capped at 1 MB and 5,000 events; CSV fields are capped at 4,000 characters and columns at 100.
- No uploaded file, pasted log, note, indicator or report is transmitted to a remote API by the workbench.
- Rendered values are React text nodes; imported HTML is never interpreted.
- No indicator is automatically opened, enriched, attributed or labelled malicious.
- IP, domain and hash matches are syntactic observations, not verdicts.
- Imported logs can contain credentials, personal information and sensitive operational details. Users must have authorisation and a lawful basis to process them.
- Malware samples and live infrastructure are out of scope; use synthetic or properly sanitised training data.

## Verification

Added Vitest coverage for JSON, NDJSON, CSV, severity normalisation, timestamps, IOC extraction, duplicate-count prevention, malformed input, and size/record/column limits. Full application typecheck, tests, build, security assurance and deployment preview must pass before merge.

## Source references for Phase 710 additions

- York University BCCC cybersecurity dataset catalogue: https://www.yorku.ca/research/bccc/ucs-technical/cybersecurity-datasets/
- WitFoo Precinct6 dataset card (large version): https://huggingface.co/datasets/witfoo/precinct6-cybersecurity-100m
- WitFoo Precinct6 dataset card (smaller companion): https://huggingface.co/datasets/witfoo/precinct6-cybersecurity

The BCCC catalogue lists 2026 releases including IoT APT, CAN intrusion detection, enterprise network intrusion detection and multi-source malware network/memory/log datasets. Availability and reuse conditions should be verified per dataset before download or redistribution. WitFoo publishes dataset cards with version, capture period, formats, sanitisation and licensing context; the large corpus is intended for research-scale analysis and the smaller companion is more practical for ordinary learner hardware.
