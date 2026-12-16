export type PublicDataset = {
  id: string;
  name: string;
  publisher: string;
  category: "threat-intelligence" | "vulnerability" | "attack-framework" | "network-research" | "malware-research" | "forensics" | "training-lab";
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
  },
  {
    id: "unsw-nb15",
    name: "UNSW-NB15 Network Intrusion Dataset",
    publisher: "UNSW Canberra Cyber Range",
    category: "network-research",
    description: "A labelled network dataset with PCAP, flow and feature records for intrusion-detection research.",
    learnerUses: ["Compare normal and attack traffic", "Build and evaluate classifiers", "Study feature and label limitations"],
    access: "download",
    url: "https://research.unsw.edu.au/projects/unsw-nb15-dataset",
    handling: "Read the dataset paper and terms, preserve the official train/test split, and avoid presenting benchmark results as production performance."
  },
  {
    id: "wireshark-samples",
    name: "Wireshark Sample Captures",
    publisher: "Wireshark Foundation and contributors",
    category: "network-research",
    description: "A collection of packet captures useful for learning protocols and testing Wireshark dissectors.",
    learnerUses: ["Learn DNS, TCP, HTTP and TLS metadata", "Practise PCAP filtering", "Build evidence-based packet timelines"],
    access: "repository",
    url: "https://wiki.wireshark.org/SampleCaptures",
    handling: "Review each capture's description and licence. Captures may include identifying data; use only the published training samples and do not redistribute without permission."
  },
  {
    id: "suricata-pcaps",
    name: "Suricata Public PCAP Collections",
    publisher: "Suricata Project",
    category: "network-research",
    description: "Curated links to packet-capture datasets for network IDS testing and performance evaluation.",
    learnerUses: ["Run offline detection tests", "Compare alerts across rule versions", "Measure false positives and false negatives"],
    access: "repository",
    url: "https://docs.suricata.io/en/latest/public-data-sets.html",
    handling: "Use offline analysis. Some sources link to malware-related captures; do not execute extracted files or open hostile URLs on a normal workstation."
  },
  {
    id: "nist-cfreds",
    name: "Computer Forensic Reference Data Sets (CFReDS)",
    publisher: "National Institute of Standards and Technology (NIST)",
    category: "forensics",
    description: "Reference forensic images and datasets designed to support tool testing and forensic education.",
    learnerUses: ["Practise disk-image examination", "Validate forensic tools", "Build reproducible evidence notes"],
    access: "portal",
    url: "https://cfreds.nist.gov/",
    handling: "Check the dataset-specific terms and hashes. Preserve originals, work from copies and record tool versions and evidence provenance."
  },
  {
    id: "owasp-juice-shop",
    name: "OWASP Juice Shop",
    publisher: "OWASP Foundation",
    category: "training-lab",
    description: "An intentionally insecure web application designed for security training and awareness.",
    learnerUses: ["Understand common web weaknesses", "Inspect HTTP requests and responses", "Practise secure remediation and retesting"],
    access: "repository",
    url: "https://github.com/juice-shop/juice-shop",
    handling: "Run locally or in an isolated training environment only. Never expose an intentionally vulnerable instance to the public internet."
  },
  {
    id: "cloudgoat",
    name: "CloudGoat Cloud Security Scenarios",
    publisher: "Rhino Security Labs",
    category: "training-lab",
    description: "Deliberately vulnerable cloud training scenarios for learning cloud attack paths and defensive remediation.",
    learnerUses: ["Understand cloud IAM misconfigurations", "Trace least-privilege failures", "Practise clean-up and remediation"],
    access: "repository",
    url: "https://github.com/RhinoSecurityLabs/cloudgoat",
    handling: "Use a dedicated disposable cloud account with budget limits and no production credentials. Follow the scenario cleanup instructions and confirm all resources are removed."
  },
];

export const publicDatasetCategories = [
  { id: "all", label: "All sources" },
  { id: "threat-intelligence", label: "Threat intelligence" },
  { id: "vulnerability", label: "Vulnerability data" },
  { id: "attack-framework", label: "Attack frameworks" },
  { id: "network-research", label: "Network research" },
  { id: "malware-research", label: "Malware research" },
  { id: "forensics", label: "Digital forensics" },
  { id: "training-lab", label: "Training labs" },
] as const;
