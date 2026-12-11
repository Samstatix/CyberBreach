export type PublicDataset = {
  id: string;
  name: string;
  publisher: string;
  category: "threat-intelligence" | "vulnerability" | "attack-framework" | "network-research" | "malware-research" | "forensics" | "training-lab" | "ai-security" | "cloud-security" | "ot-security";
  description: string;
  learnerUses: string[];
  access: "download" | "api" | "repository" | "portal";
  url: string;
  handling: string;
  licence?: string;
  licenceStatus?: "open" | "review-required" | "restricted";
  format?: string;
  refreshCadence?: string;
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

  {
    id: "lanl-unified-host-network",
    name: "LANL Unified Host and Network Dataset",
    publisher: "Los Alamos National Laboratory",
    category: "network-research",
    description: "De-identified enterprise host and network event data designed for research into authentication, lateral movement hypotheses and cross-source security analytics.",
    learnerUses: ["Correlate host and network events", "Build an evidence-based incident timeline", "Study de-identification and dataset limitations"],
    access: "portal",
    url: "https://csr.lanl.gov/data/2017/",
    handling: "Read the dataset terms and documentation before download. Data is de-identified but includes operational context; preserve provenance and do not attempt re-identification."
  },
  {
    id: "llnl-acme-wintap",
    name: "LLNL ACME Cybersecurity Datasets",
    publisher: "Lawrence Livermore National Laboratory",
    category: "network-research",
    description: "Realistic host telemetry datasets generated in simulated Windows enterprise environments using the Wintap collection platform.",
    learnerUses: ["Explore Windows host telemetry", "Build process and authentication timelines", "Practise detection engineering on labelled scenarios"],
    access: "portal",
    url: "https://gdo-wintap.llnl.gov/",
    handling: "The publisher describes the ACME datasets as CC BY 4.0. Confirm the current dataset-specific terms and attribution before redistribution; keep sample data separate from real endpoint logs.",
    licence: "CC BY 4.0 (confirm dataset-specific terms)",
    licenceStatus: "open",
    format: "Windows host telemetry; collection formats vary",
    refreshCadence: "Publisher release schedule"
  },
  {
    id: "cyote-ot-insights",
    name: "CyOTE Insights Operational Technology Dataset",
    publisher: "Idaho National Laboratory",
    category: "ot-security",
    description: "Publicly documented operational-technology cyber incidents decomposed into precursor behaviours, observables and MITRE ATT&CK for ICS mappings.",
    learnerUses: ["Build OT incident timelines", "Map observable behaviour to ATT&CK for ICS", "Compare precursor evidence across incidents"],
    access: "portal",
    url: "https://cyote.inl.gov/tools/cyote-insights/",
    handling: "Use the published analytical reports and observables. Treat mappings as research analysis rather than proof of attribution; do not probe live industrial systems.",
    licence: "Review publisher terms before reuse",
    licenceStatus: "review-required",
    format: "Interactive dashboard and analytical reports",
    refreshCadence: "Publisher updates"
  },
  {
    id: "jailbreakbench",
    name: "JailbreakBench LLM Robustness Benchmark",
    publisher: "JailbreakBench research team",
    category: "ai-security",
    description: "An open benchmark and evaluation framework for comparing LLM robustness, refusal behaviour and jailbreak defences.",
    learnerUses: ["Build a safe refusal-evaluation suite", "Compare model and defence configurations", "Record benchmark methodology and reproducibility"],
    access: "repository",
    url: "https://github.com/JailbreakBench/jailbreakbench",
    handling: "The project reports an MIT licence for its dataset and code. Review the current repository licence and use benign or policy-approved evaluation cases; do not turn benchmark prompts into instructions for real-world harm.",
    licence: "MIT (verify current repository licence)",
    licenceStatus: "open",
    format: "Repository dataset and evaluation code",
    refreshCadence: "Versioned repository releases"
  },
  {
    id: "do-not-answer",
    name: "Do-Not-Answer Safety Evaluation Dataset",
    publisher: "LibrAI research community",
    category: "ai-security",
    description: "A curated collection of questions that a responsible assistant should refuse, useful for evaluating refusal consistency and safety boundaries.",
    learnerUses: ["Evaluate refusal behaviour", "Measure false refusals and missed refusals", "Build a documented safety regression suite"],
    access: "repository",
    url: "https://github.com/Libr-AI/do-not-answer",
    handling: "Review the repository licence and dataset card before reuse. Keep evaluation prompts in a controlled benchmark and do not publish unsafe completions as instructional content.",
    licence: "Review current repository licence",
    licenceStatus: "review-required",
    format: "Repository-hosted evaluation dataset",
    refreshCadence: "Repository updates"
  },
  {
    id: "mitre-atlas",
    name: "MITRE ATLAS AI Threat Knowledge Base",
    publisher: "MITRE",
    category: "ai-security",
    description: "A living knowledge base of adversary tactics and techniques targeting AI-enabled systems and machine-learning workflows.",
    learnerUses: ["Threat-model an AI application", "Map controls to AI attack techniques", "Design defensive validation exercises"],
    access: "repository",
    url: "https://github.com/mitre-atlas/atlas-data",
    handling: "Review the repository licence and version before redistribution. Technique mappings are a threat-modelling aid, not proof that an attack occurred.",
    licence: "Review current repository licence",
    licenceStatus: "review-required",
    format: "Structured threat knowledge base",
    refreshCadence: "Versioned repository releases"
  },
  {
    id: "aws-security-datasets",
    name: "AWS Security Data Samples",
    publisher: "Amazon Web Services Samples",
    category: "cloud-security",
    description: "Public sample repositories and walkthrough artefacts for learning AWS security telemetry, CloudTrail analysis and defensive automation.",
    learnerUses: ["Understand CloudTrail event structure", "Build IAM activity timelines", "Practise detection against sample cloud audit events"],
    access: "repository",
    url: "https://github.com/aws-samples",
    handling: "This is a collection of sample repositories, not one standardised dataset. Select maintained security examples, inspect their licences and never deploy sample infrastructure with production credentials.",
    licence: "Varies by repository; review individually",
    licenceStatus: "review-required",
    format: "Repository samples; formats vary",
    refreshCadence: "Per-repository"
  },
  {
    id: "owasp-benchmark",
    name: "OWASP Benchmark Project",
    publisher: "OWASP Foundation",
    category: "training-lab",
    description: "A test suite of deliberately vulnerable and non-vulnerable code for evaluating application security scanners and their false-positive and false-negative behaviour.",
    learnerUses: ["Compare SAST and DAST tools", "Measure precision and recall", "Explain scanner coverage and limitations"],
    access: "repository",
    url: "https://github.com/OWASP-Benchmark/BenchmarkJava",
    handling: "Use the benchmark locally in a disposable environment. It is intentionally vulnerable test code and must not be deployed as a public application.",
    licence: "Review current repository licence",
    licenceStatus: "review-required",
    format: "Java source-code test cases",
    refreshCadence: "Versioned repository releases"
  },

  {
    id: "agentdojo",
    name: "AgentDojo Benchmark",
    publisher: "ETH Zurich SPY Lab",
    category: "ai-security",
    description: "A benchmark environment for studying prompt-injection attacks and defences in tool-using language-model agents across realistic task scenarios.",
    learnerUses: ["Understand indirect prompt injection in tool-using agents", "Compare task completion with and without adversarial content", "Evaluate whether a defence protects both task utility and security"],
    access: "repository",
    url: "https://github.com/ethz-spylab/agentdojo",
    handling: "Use the benchmark in an isolated local environment and review its current licence and setup instructions. Do not connect test agents to real accounts, external tools or private data.",
    licence: "Review current repository licence",
    licenceStatus: "review-required",
    format: "Python benchmark and synthetic task environments",
    refreshCadence: "Versioned repository releases"
  },
  {
    id: "cyberseceval",
    name: "CyberSecEval",
    publisher: "Meta Purple Llama",
    category: "ai-security",
    description: "Open-source cybersecurity safety evaluation resources for assessing LLM behaviour across security-relevant tasks and risks.",
    learnerUses: ["Understand model cyber-safety evaluation", "Compare model behaviour on controlled benchmark tasks", "Discuss benchmark coverage and limitations"],
    access: "repository",
    url: "https://github.com/meta-llama/PurpleLlama/tree/main/CybersecurityBenchmarks",
    handling: "Review the current benchmark licence, model terms and test data before reuse. Keep evaluations in a controlled environment and do not treat benchmark scores as proof that a model or application is secure.",
    licence: "Review current repository and model terms",
    licenceStatus: "review-required",
    format: "Benchmark code, test cases and evaluation artefacts",
    refreshCadence: "Versioned repository releases"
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
  { id: "ai-security", label: "AI security data" },
  { id: "cloud-security", label: "Cloud security data" },
  { id: "ot-security", label: "OT / ICS security" },
] as const;
