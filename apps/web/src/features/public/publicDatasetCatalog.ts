export type PublicDataset = {
  id: string;
  name: string;
  publisher: string;
  category: "threat-intelligence" | "vulnerability" | "attack-framework" | "network-research" | "malware-research";
  description: string;
  learnerUses: string[];
  access: "download" | "api" | "repository" | "portal";
  url: string;
  handling: string;
};

export const publicDatasets: PublicDataset[] = [
  {
    id: "cisa-kev",
    name: "Known Exploited Vulnerabilities Catalog",
    publisher: "Cybersecurity and Infrastructure Security Agency (CISA)",
    category: "vulnerability",
    description: "A maintained catalogue of vulnerabilities known to have been exploited in the wild.",
    learnerUses: ["Prioritise remediation", "Build vulnerability-management dashboards", "Compare CVE metadata with asset inventories"],
    access: "download",
    url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    handling: "Use the official catalogue and check its current data-use terms. A KEV listing is a prioritisation signal, not proof that a particular asset is compromised."
  },
  {
    id: "nvd",
    name: "National Vulnerability Database",
    publisher: "National Institute of Standards and Technology (NIST)",
    category: "vulnerability",
    description: "Structured CVE enrichment, severity metrics, references and product applicability information.",
    learnerUses: ["CVE research", "CVSS interpretation", "Vulnerability correlation and reporting"],
    access: "api",
    url: "https://nvd.nist.gov/developers",
    handling: "Respect API rate limits and attribution requirements. Store retrieval timestamps because records and enrichment can change."
  },
  {
    id: "mitre-attack",
    name: "MITRE ATT&CK",
    publisher: "MITRE",
    category: "attack-framework",
    description: "A knowledge base of adversary tactics, techniques and procedures based on real-world observations.",
    learnerUses: ["Map detections to techniques", "Build threat-informed exercises", "Create ATT&CK coverage visualisations"],
    access: "repository",
    url: "https://github.com/mitre-attack/attack-stix-data",
    handling: "Review the repository licence and release version before redistributing data. ATT&CK technique mappings are analytical context, not attribution proof."
  },
  {
    id: "urlhaus",
    name: "URLhaus",
    publisher: "abuse.ch",
    category: "threat-intelligence",
    description: "Community threat-intelligence data focused on URLs used for malware distribution.",
    learnerUses: ["Threat-feed parsing", "IOC enrichment", "Detection engineering with sanitised indicators"],
    access: "portal",
    url: "https://urlhaus.abuse.ch/",
    handling: "Treat indicators as hostile. Never visit or execute listed URLs in a normal browser; use defanged values and isolated analysis environments."
  },
  {
    id: "malwarebazaar",
    name: "MalwareBazaar",
    publisher: "abuse.ch",
    category: "malware-research",
    description: "A malware sample exchange and metadata service for security research.",
    learnerUses: ["Sample metadata analysis", "Hash-based research", "Malware-family trend exercises"],
    access: "api",
    url: "https://bazaar.abuse.ch/",
    handling: "Do not download or execute samples on learner devices. Start with metadata and hashes; any sample analysis must use a disposable, isolated malware lab."
  },
  {
    id: "feodotracker",
    name: "Feodo Tracker",
    publisher: "abuse.ch",
    category: "threat-intelligence",
    description: "Indicators related to botnet command-and-control infrastructure tracked by abuse.ch.",
    learnerUses: ["IOC lifecycle analysis", "Threat-feed normalisation", "Time-series threat research"],
    access: "download",
    url: "https://feodotracker.abuse.ch/",
    handling: "Indicators can be stale or context-dependent. Preserve first-seen and last-seen timestamps and do not treat an IP address alone as proof of malicious activity."
  },
  {
    id: "cicids2017",
    name: "CICIDS2017 Intrusion Detection Dataset",
    publisher: "Canadian Institute for Cybersecurity, University of New Brunswick",
    category: "network-research",
    description: "A labelled network-traffic research dataset designed for intrusion-detection experiments.",
    learnerUses: ["Feature engineering", "Detection model evaluation", "False-positive and class-imbalance analysis"],
    access: "download",
    url: "https://www.unb.ca/cic/datasets/ids-2017.html",
    handling: "Review dataset documentation and licence. Labels and capture conditions have limitations; do not present benchmark accuracy as production detection performance."
  },
  {
    id: "otx",
    name: "AlienVault Open Threat Exchange",
    publisher: "AT&T Cybersecurity",
    category: "threat-intelligence",
    description: "Community-shared threat intelligence pulses and indicators for research and enrichment.",
    learnerUses: ["Threat-intelligence enrichment", "IOC correlation", "Source-confidence comparison"],
    access: "api",
    url: "https://otx.alienvault.com/",
    handling: "Community submissions vary in quality. Record source, confidence, timestamps and corroboration; review API terms and quotas."
  }
];

export const publicDatasetCategories = [
  { id: "all", label: "All sources" },
  { id: "threat-intelligence", label: "Threat intelligence" },
  { id: "vulnerability", label: "Vulnerability data" },
  { id: "attack-framework", label: "Attack frameworks" },
  { id: "network-research", label: "Network research" },
  { id: "malware-research", label: "Malware research" },
] as const;
