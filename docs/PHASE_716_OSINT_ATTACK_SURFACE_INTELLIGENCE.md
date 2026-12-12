# Phase 716 — OSINT and External Attack-Surface Intelligence

## Objective

Add public certificate, registration and web-archive sources, together with open-source OSINT tools and a passive-first asset-inventory learning pathway.

## Public knowledge sources added

- **crt.sh** — search certificate-transparency observations for hostnames.
- **Let's Encrypt CT documentation** — understand certificate transparency and public log monitoring.
- **Common Crawl Index** — discover historical public URLs and archived web content.
- **ICANN RDAP Lookup** — retrieve domain registration data through the modern Registration Data Access Protocol.

## Open-source tools added

- OWASP Amass — attack-surface mapping and asset discovery.
- ProjectDiscovery Subfinder — passive subdomain discovery.
- theHarvester — public-source OSINT collection.
- SpiderFoot — OSINT automation and correlation.
- BBOT — modular OSINT and attack-surface discovery.

## Learning pathway

**Build a passive OSINT asset inventory** teaches learners to:
- Define a written, organisation-owned scope.
- Correlate RDAP, certificate transparency and public web-index observations.
- Use passive discovery first.
- Validate ownership and current status before deeper testing.
- Preserve source provenance, retrieval dates and confidence.
- Handle personal data and potentially sensitive historical content responsibly.

## Safety and privacy boundaries

- Publicly visible data is not automatically free of privacy obligations.
- Use OSINT tools only for domains and assets you own or are explicitly authorised to assess.
- Begin with passive collection; active modules can generate network traffic and require explicit permission.
- A certificate observation is not proof that a host currently resolves or is owned by the organisation.
- Historical crawls can contain exposed secrets or personal information. Do not republish them.
- Do not use OSINT to dox, harass, profile or target individuals.
- Respect API rate limits, source terms and data minimisation requirements.

## Official references

- OWASP Amass: https://owasp.org/projects/amass
- OWASP Amass documentation: https://owasp-amass.github.io/docs/
- Subfinder: https://github.com/projectdiscovery/subfinder
- theHarvester: https://github.com/laramies/theHarvester
- SpiderFoot: https://github.com/smicallef/spiderfoot
- BBOT: https://github.com/blacklanternsecurity/bbot
- crt.sh: https://crt.sh/
- Let's Encrypt CT: https://letsencrypt.org/docs/ct-logs/
- Common Crawl: https://index.commoncrawl.org/
- ICANN RDAP: https://lookup.icann.org/

## Verification

Regression tests cover the new public sources, OSINT tools, category filter and passive-first learning pathway. CI and security assurance workflows include this branch.
