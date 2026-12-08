import { findCourse, findLesson } from "../academy/academyContent";
import { findChallenge } from "../ctf/challengeCatalog";
import { getMissionStages, practicalMissions } from "../labs/interactiveMissions";
import { findProfessionalMission } from "../labs/professionalMissionEngine";
import { guardianProfiles, type CyberBreachFactionId } from "../story/cyberBreachLore";
import { isGuardianMentorPath } from "./guardianMentorLenses";

export type CyroTeachingMode = "explain" | "hint" | "quiz" | "next-step";
export type CyroQuickAction = { label: string; prompt: string; mode: CyroTeachingMode };
export type CyroChallengeContext = {
  title: string;
  category: string;
  difficulty: string;
  summary: string;
  objective: string;
  prerequisites: string[];
  tags: string[];
};
export type CyroGuardianContext = {
  path: CyberBreachFactionId;
  faction: string;
  name: string;
  title: string;
  motto: string;
  philosophy: string;
  objective: string;
  isTemporary: boolean;
};
export type CyroPageGuide = {
  label: string;
  detail: string;
  actions: CyroQuickAction[];
  challengeContext?: CyroChallengeContext;
  guardianContext?: CyroGuardianContext;
};

const action = (label: string, prompt: string, mode: CyroTeachingMode = "explain"): CyroQuickAction => ({ label, prompt, mode });
const titleCase = (value: string) => value.split("-").filter(Boolean).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
const defaultGuide = (): CyroPageGuide => ({
  label: "CYBERBREACH",
  detail: "Pick a topic, ask a question, or tell me what you are trying to learn. We can work through it one step at a time.",
  actions: [
    action("Help me get started", "Help me choose a beginner-friendly starting point in CyberBreach.", "next-step"),
    action("Explain a concept", "Ask me which cybersecurity concept I want explained, then teach it simply."),
    action("Quiz me", "Ask me one beginner-friendly cybersecurity question and wait for my answer.", "quiz"),
  ],
});

function getBaseCyroPageGuide(pathname: string, search = ""): CyroPageGuide {
  const path = pathname || "/";
  const params = new URLSearchParams(search);

  const lessonMatch = path.match(/^\/academy\/lessons\/([a-z0-9-]+)$/);
  if (lessonMatch) {
    const found = findLesson(lessonMatch[1]);
    if (found) {
      const course = found.course;
      const lesson = found.lesson;
      return {
        label: "ACADEMY LESSON",
        detail: course.title + " · " + lesson.title,
        actions: [
          action("Explain this lesson", "Walk me through \"" + lesson.title + "\" in simple steps. Start with the main idea and use one everyday example."),
          action("Check my understanding", "Quiz me on \"" + lesson.title + "\". Ask one question and wait for my answer.", "quiz"),
          action("Connect the concepts", "Show me how the key ideas in \"" + lesson.title + "\" connect to a practical defensive cybersecurity example."),
        ],
      };
    }
  }

  const courseMatch = path.match(/^\/academy\/courses\/([a-z0-9-]+)$/);
  if (courseMatch) {
    const course = findCourse(courseMatch[1]);
    if (course) {
      return {
        label: "ACADEMY COURSE",
        detail: course.title + " · " + course.lessons.length + " lessons",
        actions: [
          action("Explain this course", "Give me a simple overview of \"" + course.title + "\" and what I will learn."),
          action("Choose my next lesson", "Help me choose a sensible starting lesson in \"" + course.title + "\" based on a beginner's learning sequence.", "next-step"),
          action("Quiz me", "Ask me one introductory question about \"" + course.title + "\" and wait for my answer.", "quiz"),
        ],
      };
    }
  }

  const challengeMatch = path.match(/^\/ctf\/challenge\/([a-z0-9-]+)$/);
  if (challengeMatch) {
    const challenge = findChallenge(challengeMatch[1]);
    if (challenge) {
      const category = titleCase(challenge.category);
      return {
        label: "CTF CHALLENGE",
        detail: challenge.title + " · " + category + " · " + challenge.difficulty.toUpperCase(),
        challengeContext: {
          title: challenge.title,
          category: challenge.category,
          difficulty: challenge.difficulty,
          summary: challenge.summary,
          objective: challenge.objective,
          prerequisites: challenge.prerequisites.slice(0, 6),
          tags: challenge.tags.slice(0, 8),
        },
        actions: [
          action("Break down the brief", "Help me understand the objective of \"" + challenge.title + "\" and what I should look for first. Do not solve it or reveal the flag."),
          action("Give me a hint", "Give me one progressive hint for \"" + challenge.title + "\". Help me reason from the evidence without revealing the flag, final answer or full solution.", "hint"),
          action("Review prerequisites", "Teach me the prerequisite concepts for \"" + challenge.title + "\" before I continue. Use simple examples."),
        ],
      };
    }
  }

  const categoryMatch = path.match(/^\/ctf\/([a-z0-9-]+)$/);
  if (categoryMatch) {
    const category = titleCase(categoryMatch[1]);
    return {
      label: "CTF ARENA",
      detail: category + " challenges · Learn the method before chasing the answer.",
      actions: [
        action("Approach this category", "Teach me a safe, beginner-friendly method for approaching " + category + " CTF challenges."),
        action("Explain the fundamentals", "What fundamentals should I understand before attempting " + category + " challenges?"),
        action("Quiz me", "Ask me one short question about " + category + " and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path === "/labs/missions") {
    const mission = practicalMissions.find((item) => item.id === params.get("mission"));
    if (mission) {
      const stages = getMissionStages(mission);
      if (stages.length === 0) return defaultGuide();
      const stageIndex = Math.max(0, Math.min(stages.length - 1, Math.trunc(Number(params.get("stage") ?? 0)) || 0));
      const stage = stages[stageIndex];
      return {
        label: "GUIDED PRACTICE ROOM",
        detail: mission.title + " · " + mission.discipline + " · Stage " + (stageIndex + 1) + " of " + stages.length,
        actions: [
          action("Explain this stage", "Explain the goal of \"" + stage.title + "\" in \"" + mission.title + "\" and what evidence I should examine first."),
          action("Guide my next step", "Help me decide on one safe next step for \"" + stage.title + "\". Do not give away the expected answer.", "next-step"),
          action("Check my reasoning", "Ask me one question that checks my understanding of the current stage in \"" + mission.title + "\".", "quiz"),
        ],
      };
    }
    return {
      label: "GUIDED PRACTICE ROOMS",
      detail: "Work through a controlled simulation. I can explain the evidence, the task and the defensive lesson.",
      actions: [
        action("Choose a practice room", "Help me choose a beginner-friendly guided practice room.", "next-step"),
        action("Explain the simulation", "Explain how to approach a browser-based cybersecurity simulation safely."),
        action("Quiz me", "Ask me one question about safe lab practice and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path === "/labs/professional-missions") {
    const mission = findProfessionalMission(params.get("case"));
    if (mission) {
      if (mission.stages.length === 0) return defaultGuide();
      const stageIndex = Math.max(0, Math.min(mission.stages.length - 1, Math.trunc(Number(params.get("stage") ?? 0)) || 0));
      const stage = mission.stages[stageIndex];
      return {
        label: "PROFESSIONAL MISSION",
        detail: mission.title + " · " + stage.title + " · Stage " + (stageIndex + 1) + " of " + mission.stages.length,
        actions: [
          action("Understand the decision", "Help me understand the decision in \"" + stage.title + "\" and the evidence that matters most."),
          action("Compare the options", "Help me compare the available approaches for \"" + stage.title + "\" without choosing for me."),
          action("Review the discipline", "Explain the professional security workflow behind \"" + mission.title + "\" in simple steps."),
        ],
      };
    }
  }

  if (path === "/ctf") {
    return {
      label: "CTF ARENA",
      detail: "Choose a challenge category, practise a method and use hints to build your reasoning.",
      actions: [
        action("Choose a category", "Help me choose a beginner-friendly CTF category based on the concepts I know.", "next-step"),
        action("Explain CTF basics", "Explain what a CTF challenge is and how to approach one responsibly."),
        action("Quiz me", "Ask me one beginner-friendly CTF fundamentals question and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path === "/labs") {
    return {
      label: "CYBER LABS",
      detail: "Practise with controlled simulations and learn what the evidence means.",
      actions: [
        action("Choose a lab", "Help me choose a beginner-friendly CyberBreach lab based on my current experience.", "next-step"),
        action("Explain lab safety", "Explain how to learn from a browser-based cybersecurity simulation safely."),
        action("Quiz me", "Ask me one question about practical cybersecurity fundamentals and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path.startsWith("/labs/")) {
    const labName = titleCase(path.split("/").filter(Boolean).at(-1) ?? "Cyber Labs");
    return {
      label: "CYBER LAB",
      detail: labName + " · A controlled learning environment",
      actions: [
        action("Explain this lab", "Explain the core ideas behind " + labName + " in simple language."),
        action("What should I observe?", "Tell me what kinds of outputs or evidence matter when learning " + labName + ". Do not claim to inspect my screen."),
        action("Plan my next step", "Suggest one safe, beginner-friendly next step for learning " + labName + ".", "next-step"),
      ],
    };
  }

  if (path.startsWith("/academy")) {
    return {
      label: "CYBER ACADEMY",
      detail: "Build knowledge in order, from foundations to practical security skills.",
      actions: [
        action("Find a starting point", "Help me choose a beginner-friendly Academy starting point.", "next-step"),
        action("Explain a topic", "Ask me which Academy topic I want explained, then teach it simply."),
        action("Quiz me", "Ask me one foundational cybersecurity question and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path === "/factions") {
    return {
      label: "PATH & GUARDIANS",
      detail: "Your personal path shapes your story and guidance only. Seasonal competition membership is separate, and every learning area stays open.",
      actions: [
        action("Compare the three perspectives", "Compare Sentinel, Phantom and Rogue perspectives on The Breach. Separate established events from faction beliefs, and do not portray any path as inherently right or wrong."),
        action("Explain my personal path", "Explain how a personal learning path and its Guardian can shape examples and motivation without restricting my curriculum access."),
        action("Personal path vs season membership", "Explain the difference between my saved personal learning path and optional seasonal competition membership."),
      ],
    };
  }

  if (path === "/hq") {
    return {
      label: "FACTION HEADQUARTERS",
      detail: "Use your headquarters to orient your next learning objective. A Guardian is a path mentor, not a separate AI agent or an access gate.",
      actions: [
        action("Plan my next objective", "Help me choose one safe, achievable learning objective using my verified progress and personal path as an optional lens.", "next-step"),
        action("Understand my headquarters", "Explain how the faction headquarters, CYRO and the three Guardians fit together without treating them as separate AI agents."),
        action("Compare the paths", "Compare Sentinel, Phantom and Rogue philosophies while preserving the open-curriculum promise."),
      ],
    };
  }

  if (path === "/battles") {
    return {
      label: "BATTLE ARENA",
      detail: "Prepare with your team, understand the rules and focus on verified learning outcomes.",
      actions: [
        action("Prepare for a battle", "Help me prepare for a CyberBreach team battle with a safe role split, communication plan and review checklist.", "next-step"),
        action("Explain the scoring", "Explain how verified battle outcomes differ from personal Academy XP and seasonal faction contribution."),
        action("Quiz me on teamwork", "Ask me one question about responsible teamwork and fair play in a cybersecurity competition.", "quiz"),
      ],
    };
  }

  if (path === "/operations" || path.startsWith("/operations/")) {
    return {
      label: "SECURITY OPERATIONS",
      detail: "Separate evidence from assumptions and work through a defensible response.",
      actions: [
        action("Triage the situation", "Walk me through a safe defensive alert-triage process, one step at a time."),
        action("Explain the evidence", "Help me distinguish observed evidence, assumptions and unanswered questions."),
        action("Plan a response", "Help me outline a proportionate defensive response and explain the trade-offs.", "next-step"),
      ],
    };
  }

  if (path === "/investigation") {
    return {
      label: "EVIDENCE BOARD",
      detail: "The Signal at the Edge · Synthetic records, competing explanations and explicit evidence limitations.",
      actions: [
        action("Separate observation from conclusion", "Help me distinguish what each synthetic evidence record directly observes from what it does not establish. Explain source, timestamp, provenance and limitations without inventing facts."),
        action("Compare the hypotheses", "Compare the three working hypotheses using supporting, challenging and contextual evidence. Do not declare a hypothesis correct, assign guilt or treat an indicator as proof."),
        action("Plan the next evidence check", "Suggest one safe, proportionate follow-up check that could distinguish the competing explanations. Explain what result would support or weaken each hypothesis, and preserve uncertainty.", "next-step"),
      ],
    };
  }

  if (path === "/campaign") {
    return {
      label: "FIELD CAMPAIGN",
      detail: "The Signal at the Edge · Five connected milestones built from verified learning activity.",
      actions: [
        action("Explain the campaign", "Explain the five milestones in The Signal at the Edge. Show how Academy lessons, CTF solves and hands-on activity connect, and distinguish an available mission from an evidence-complete milestone."),
        action("What can I unlock next?", "Use only the authenticated learner progress snapshot to explain the next campaign milestone and its remaining evidence requirements. Guided practice-room activity may be browser-local and absent from the server snapshot; ask the learner rather than assuming zero. Do not invent completions."),
        action("Plan my next milestone", "Help me choose one safe, achievable CyberBreach learning activity that contributes to my next campaign milestone. Explain why it helps, and remind me that opening a destination page does not complete a milestone.", "next-step"),
      ],
    };
  }

  if (path === "/command-center") {
    return {
      label: "CYBERBREACH COMMAND CENTER",
      detail: "A central map of the story, campaign, evidence, portfolio, adaptive learning, tabletop and capstone experiences.",
      actions: [
        action("Which area should I visit next?", "Ask the learner what they want to practise or understand, then recommend one relevant CyberBreach destination. Explain why it fits without assuming skill mastery.", "next-step"),
        action("Explain the learning journey", "Explain how Academy learning, CTF reasoning, safe labs, campaign milestones, investigations and the capstone fit together."),
        action("Help me prepare for the capstone", "Suggest prerequisite learning and safe practical activities before the final defensive incident-response capstone. Do not claim that opening an area completes its requirements."),
      ],
    };
  }

  if (path === "/final-campaign") {
    return {
      label: "THE BREACH / FINAL CAMPAIGN",
      detail: "A fictional four-stage defensive capstone covering triage, evidence, containment and executive communication.",
      actions: [
        action("Explain the current stage", "Explain the current final-campaign stage in simple language, including its evidence, objective and decision trade-offs. Do not reveal future answers."),
        action("Review my incident report", "Help the learner distinguish confirmed facts, assessment, uncertainty, impact and next steps in their generated training report. Never invent incident facts."),
        action("Prepare for the executive debrief", "Explain how to communicate a concise defensive incident briefing to non-technical decision-makers, including scope, actions, limitations and accountable follow-up.", "next-step"),
      ],
    };
  }

  if (path === "/team-operations") {
    return {
      label: "TEAM OPERATIONS TABLETOP",
      detail: "A single-player simulation of three coordinated defensive roles. The scenario is fictional and does not connect real users into a live team.",
      actions: [
        action("Explain the team roles", "Explain the responsibilities of the Incident Commander, Threat Analyst and Evidence Custodian, including how their handoffs support a proportionate response."),
        action("Review my team decision", "Help the learner understand the trade-offs in their selected tabletop response. Do not claim that the tabletop represents a live incident or a real team's actions."),
        action("What makes a good handoff?", "Explain how to pass a concise incident handoff with scope, verified observations, evidence provenance, uncertainty and next action.", "next-step"),
      ],
    };
  }

  if (path === "/learning-plan") {
    return {
      label: "CYRO ADAPTIVE LEARNING",
      detail: "Your study route combines your chosen goal and weekly pace with verified lesson progress and recent low-stakes self-check signals. A missed sample question is not proof of a knowledge gap or a measure of mastery.",
      actions: [
        action("Explain my next learning step", "Use my saved learning goal, weekly time, verified completed lessons and available recent self-check signals to explain why the displayed next step fits. Treat completion as activity, not mastery, and treat self-checks as small samples.", "next-step"),
        action("Explain my learning coverage", "Use the displayed full-curriculum coverage map to explain which courses and lesson groups I have started, completed or not yet explored. Treat completion as recorded activity, not proof of skill or mastery, and suggest one sensible next area only if I ask.", "next-step"),
        action("Compare the three Guardian approaches", "Compare AEGIS, VEX and NULL on the same hypothetical cybersecurity scenario. For each, explain what evidence it notices, its first question, one safe next step and a possible blind spot. Separate known facts from assumptions, avoid declaring a faction correct, and finish with a balanced evidence-led sequence. Do not change my saved Guardian identity or score this as a test."),
        action("Review my response decision", "Help me examine a possible response to the current hypothetical scenario. Assess whether it is proportionate to the evidence available, identify operational trade-offs, and state what new evidence would justify a stronger or lighter response. Do not treat the exercise as a score or give instructions for unauthorised activity."),
        action("Explore a scenario branch", "Using the current hypothetical scenario and the response I describe, outline one plausible fictional next-evidence branch. Label it clearly as a simulation, not a prediction. Explain how the new evidence would change the assessment and what question should be asked next."),
        action("Draft a stakeholder update", "Draft a concise technical-team or leadership update for the current hypothetical scenario. Separate verified facts from unknowns, state that no compromise or disclosure is confirmed unless the evidence says so, describe proportionate next steps and name the evidence that would trigger reassessment. Label the update as a fictional training example."),
        action("Review evidence source quality", "For the current hypothetical scenario, explain what each source directly supports, what it cannot prove and what independent evidence could corroborate it. Distinguish system records, direct observations, reported statements and analyst inferences. Do not assign numeric confidence or treat a source as proof beyond its scope."),
        action("Plan evidence preservation", "Create a hypothetical evidence-preservation checklist for the current scenario. Include source records, collection scope and timezone, original-record protection, access control, integrity metadata and chain-of-custody notes. Distinguish a plan from evidence that has actually been collected, and avoid copying unnecessary personal data."),
        action("Compare investigation hypotheses", "For the current fictional Guardian scenario, compare each plausible hypothesis with its supporting context, alternative explanation, evidence that could challenge it and next authorised validation. Do not assign probabilities or confidence scores, and do not declare any hypothesis true without sufficient evidence."),
        action("Plan a revision session", "Explain the due, upcoming and paused cards in my spaced-repetition revision queue. Help me choose a manageable review session, but do not claim to change any schedule record in chat.", "next-step"),
        action("Teach me a topic to revisit", "Ask which topic I want to revisit, then teach it from first principles with a simple example and one gentle check for understanding. Do not label it as a weakness."),
        action("Adjust my learning route", "Help me compare the existing Cyber Academy learning goals and weekly study paces. Keep the learner in control and recommend one manageable adjustment only if requested."),
      ],
    };
  }

  if (path === "/chronicle") {
    return {
      label: "THE LIVING STORY ARCHIVE",
      detail: "Story fragments open from your recorded Academy, CTF and hands-on progress. The shared record stays separate from each faction's interpretation.",
      actions: [
        action("Explain the archive", "Explain the unlocked CyberBreach story fragments. Separate established shared events from Sentinel, Phantom and Rogue interpretations. Do not invent activities or claim that any faction caused The Breach."),
        action("What can I unlock next?", "Using the authenticated learner progress snapshot, explain which story-fragment requirements are met and what remains. Guided practice-room completions may be browser-local and absent from the server snapshot; ask the learner about them rather than assuming zero. Suggest one safe learning activity that could help meet the next requirement.", "next-step"),
        action("Compare the three perspectives", "Compare how AEGIS, VEX and NULL might interpret the current CyberBreach story without declaring one faction correct or guilty."),
        action("Help me think through a decision", "Help the learner compare the options in the current Chronicle decision. Explain trade-offs and uncertainty without choosing on their behalf, revealing future story content or claiming the choice changes shared canon. Remind them that decisions are currently saved only in this browser."),
      ],
    };
  }

  if (path === "/progression") {
    return {
      label: "LEARNING PROGRESSION",
      detail: "Use verified completed lessons to plan a next step. Completion alone does not prove mastery.",
      actions: [
        action("Plan my next step", "Based on my verified completed Academy lessons, suggest one achievable next step.", "next-step"),
        action("Review a foundation", "Help me choose one foundational topic to revise."),
        action("Quiz me", "Ask me one question to check my understanding before recommending a harder topic.", "quiz"),
      ],
    };
  }

  if (path.startsWith("/research")) {
    return {
      label: "AI SECURITY RESEARCH",
      detail: "Explore AI security, model behaviour and safe evaluation.",
      actions: [
        action("Explain an AI risk", "Explain one important AI security risk with a simple example."),
        action("Plan a safe test", "Help me design a controlled, authorized AI security evaluation.", "next-step"),
        action("Quiz me", "Ask me one question about AI security and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path.startsWith("/community")) {
    return {
      label: "COMMUNITY",
      detail: "Learn together while protecting privacy and practising responsible disclosure.",
      actions: [
        action("Community guidelines", "Explain how to share cybersecurity findings responsibly."),
        action("Prepare a write-up", "Help me structure a clear, privacy-safe learning write-up."),
        action("Quiz me", "Ask me one question about responsible disclosure and wait for my answer.", "quiz"),
      ],
    };
  }

  if (path === "/dashboard") {
    return {
      label: "YOUR DASHBOARD",
      detail: "Turn your current learning activity into one manageable next step.",
      actions: [
        action("Plan my next step", "Help me choose one achievable next learning step using only verified progress.", "next-step"),
        action("Explain my options", "Explain the main CyberBreach learning areas and what each is for."),
        action("Quiz me", "Ask me one short cybersecurity question and wait for my answer.", "quiz"),
      ],
    };
  }

  return defaultGuide();
}


export function getCyroPageGuide(
  pathname: string,
  search = "",
  preferredPath: CyberBreachFactionId | null = null,
): CyroPageGuide {
  const guide = getBaseCyroPageGuide(pathname, search);
  const requestedLens = new URLSearchParams(search).get("mentor");
  const temporaryPath = isGuardianMentorPath(requestedLens) ? requestedLens : null;
  const activePath = temporaryPath ?? preferredPath;
  if (!activePath) return guide;

  const guardian = guardianProfiles[activePath];
  const guardianContext: CyroGuardianContext = {
    path: activePath,
    faction: guardian.faction,
    name: guardian.name,
    title: guardian.title,
    motto: guardian.motto,
    philosophy: guardian.philosophy,
    objective: guardian.objective,
    isTemporary: temporaryPath !== null && temporaryPath !== preferredPath,
  };
  const guardianAction = action(
    "Use " + guardian.name + "'s lens",
    "Help me examine the current topic through " + guardian.name + "'s " + guardian.title +
      " perspective: " + guardian.philosophy +
      (guardianContext.isTemporary ? " This is a temporary teaching lens selected for this page and does not change my saved Guardian identity or seasonal membership." : "") +
      " Keep CYRO neutral. Treat this as one optional perspective, not an established fact or a rule for what I must believe. Never restrict my learning options.",
  );

  return {
    ...guide,
    guardianContext,
    actions: [...guide.actions, guardianAction],
  };
}
