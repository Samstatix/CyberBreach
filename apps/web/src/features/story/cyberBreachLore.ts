export type CyberBreachFactionId = "sentinel" | "phantom" | "rogue";

export const cyberBreachWorld = {
  protocol: {
    name: "The Protocol",
    summary: "A shared framework of rules and safeguards that once kept the connected digital world coordinated and trusted.",
  },
  breach: {
    name: "The Breach",
    summary: "The Breach fractured the Protocol-governed world. Systems and identities were compromised, trust broke down, and the event exposed how fragile the digital order had become.",
  },
  cloudfall: {
    name: "Cloudfall",
    summary: "In the aftermath of The Breach, Cloudfall appeared: an unknown domain shaped by unfamiliar technology that no faction fully understands.",
  },
  conflict:
    "The factions disagree about what caused The Breach and what should happen next. Sentinel believes the Phantoms helped cause it; Phantom rejects easy blame and searches for the truth; Rogue follows curiosity toward Cloudfall. Their conflict is ideological, not a simple struggle between heroes and villains.",
  learnerPromise:
    "Your chosen path shapes your identity, story and guidance. It never limits what you can learn: every Academy subject, lab, CTF category and research area remains open to every learner.",
} as const;

export const guardianProfiles = {
  sentinel: {
    id: "sentinel",
    number: "01",
    faction: "SENTINEL",
    name: "AEGIS",
    title: "THE SHIELDBEARER",
    role: "The Shieldbearer",
    motto: "PROTECT WHAT MATTERS.",
    copy: "Protect the Protocol. Defend systems. Build resilience.",
    detail:
      "Sentinels believe shared rules and stable systems protect everyone. Many believe the Phantoms' challenges helped cause The Breach, and they are determined to prevent another fracture.",
    philosophy: "Security begins with responsibility, stability and protection.",
    welcome:
      "Start with the evidence, Operator. Understand what is at risk, then protect it.",
    objective:
      "Investigate a signal, preserve the evidence and recommend a proportionate defence.",
    color: "#55A8FF",
  },
  phantom: {
    id: "phantom",
    number: "02",
    faction: "PHANTOM",
    name: "VEX",
    title: "THE CHALLENGER",
    role: "The Challenger",
    motto: "QUESTION WHAT EXISTS.",
    copy: "Challenge assumptions. Examine the evidence. Test with permission.",
    detail:
      "Phantoms distrust restrictions that go unquestioned. They investigate the causes of The Breach and challenge the Sentinel account. Phantom is not a villain: its aim is understanding through authorised testing, not destruction.",
    philosophy: "Trust must be earned. Systems should withstand scrutiny.",
    welcome:
      "Do not accept an answer just because it is official. Ask what the evidence can prove—and test only with permission.",
    objective:
      "Challenge a safe assumption in an authorised lab and document what the evidence shows.",
    color: "#FF667D",
  },
  rogue: {
    id: "rogue",
    number: "03",
    faction: "ROGUE",
    name: "NULL",
    title: "THE WAYFINDER",
    role: "The Wayfinder",
    motto: "FOLLOW THE UNKNOWN.",
    copy: "Explore Cloudfall. Study unfamiliar technology. Find your own route.",
    detail:
      "Rogues follow curiosity toward Cloudfall, the unfamiliar domain that appeared after The Breach. They want to understand its technology, not control it.",
    philosophy: "The unknown is worth exploring with care and curiosity.",
    welcome:
      "Cloudfall is not a prize to claim. It is a mystery to understand. Follow the question that interests you most.",
    objective:
      "Choose a learning route and investigate a new technology question.",
    color: "#B7A5FF",
  },
} as const;

export const guardianOrder = [
  guardianProfiles.sentinel,
  guardianProfiles.phantom,
  guardianProfiles.rogue,
] as const;
