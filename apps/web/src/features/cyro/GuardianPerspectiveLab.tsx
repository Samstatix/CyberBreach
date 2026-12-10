import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { Compass, Crosshair, ShieldCheck, Scale, Eye, CircleHelp } from "lucide-react";
import EnterpriseSiemArchitectureSimulator from "./EnterpriseSiemArchitectureSimulator";
import AdvancedLogCorrelationEngine from "./AdvancedLogCorrelationEngine";
import UebaBehaviourAnalytics from "./UebaBehaviourAnalytics";
import IncidentEscalationCrisisCoordination from "./IncidentEscalationCrisisCoordination";
import SocPerformanceMaturityAssessment from "./SocPerformanceMaturityAssessment";
import OpenDataChallengeForge from "./OpenDataChallengeForge";
import SecurityDataLakeRetention from "./SecurityDataLakeRetention";
import ThreatIntelligenceEnrichment from "./ThreatIntelligenceEnrichment";
import VulnerabilityRiskPrioritisation from "./VulnerabilityRiskPrioritisation";
import DetectionValidationLab from "./DetectionValidationLab";
import MultiTenantSocWorkspaces from "./MultiTenantSocWorkspaces";
import RbacAuditGovernance from "./RbacAuditGovernance";
import ExecutiveSecurityDashboard from "./ExecutiveSecurityDashboard";
import EnterpriseSocCapstone from "./EnterpriseSocCapstone";
import SoarApprovalWorkflow from "./SoarApprovalWorkflow";
import DataBackedLabSuite from "./DataBackedLabSuite";
import OpenResourceIntegrationHub from "./OpenResourceIntegrationHub";
import OpenRangeIntegrationConsole from "./OpenRangeIntegrationConsole";
import RangeBlueprintDesigner from "./RangeBlueprintDesigner";
import RangeOperationsConsole from "./RangeOperationsConsole";
import OpenResourceExpansion from "./OpenResourceExpansion";
import { guardianOrder, type CyberBreachFactionId } from "../story/cyberBreachLore";
import { findGuardianPerspectiveScenario, guardianPerspectiveScenarios } from "./guardianPerspectiveLab";
import EvidenceClassificationExercise from "./EvidenceClassificationExercise";
import ProportionateResponseSimulator from "./ProportionateResponseSimulator";
import ScenarioDebriefExport from "./ScenarioDebriefExport";
import ScenarioEvidenceTimeline from "./ScenarioEvidenceTimeline";
import EvidenceCorroborationWorkbench from "./EvidenceCorroborationWorkbench";
import EvidencePreservationPlanner from "./EvidencePreservationPlanner";
import InvestigationHypothesisRegister from "./InvestigationHypothesisRegister";
import InvestigationDecisionTree from "./InvestigationDecisionTree";
import AttackSurfaceInvestigationSimulator from "./AttackSurfaceInvestigationSimulator";
import ThreatIntelligenceCorrelation from "./ThreatIntelligenceCorrelation";
import IncidentImpactAssessment from "./IncidentImpactAssessment";
import RootCauseAnalysisWorkspace from "./RootCauseAnalysisWorkspace";
import AutomatedInvestigationReport from "./AutomatedInvestigationReport";
import IncidentResponsePlaybookBuilder from "./IncidentResponsePlaybookBuilder";
import RecoveryOperationsSimulator from "./RecoveryOperationsSimulator";
import SecurityControlEffectivenessReview from "./SecurityControlEffectivenessReview";
import DigitalForensicsWorkspace from "./DigitalForensicsWorkspace";
import SocAnalystSkillsPortfolio from "./SocAnalystSkillsPortfolio";
import IntegratedIncidentCapstone from "./IntegratedIncidentCapstone";
import SiemInvestigationLab from "./SiemInvestigationLab";
import DetectionEngineeringWorkbench from "./DetectionEngineeringWorkbench";
import ThreatHuntingHypothesisEngine from "./ThreatHuntingHypothesisEngine";
import PurpleTeamDetectionValidation from "./PurpleTeamDetectionValidation";
import AdvancedSocOperationsSimulation from "./AdvancedSocOperationsSimulation";
import ScenarioBriefingComposer from "./ScenarioBriefingComposer";

type LensSelection = "compare" | CyberBreachFactionId;

const icons = {
  sentinel: ShieldCheck,
  phantom: Crosshair,
  rogue: Compass,
};

export default function GuardianPerspectiveLab() {
  const [scenarioId, setScenarioId] = useState(guardianPerspectiveScenarios[0].id);
  const [lensSelection, setLensSelection] = useState<LensSelection>("compare");
  const scenario = useMemo(
    () => findGuardianPerspectiveScenario(scenarioId) ?? guardianPerspectiveScenarios[0],
    [scenarioId],
  );

  const visibleGuardians = lensSelection === "compare"
    ? guardianOrder
    : guardianOrder.filter((guardian) => guardian.id === lensSelection);

  return (
    <section className="guardian-perspective-lab" aria-labelledby="guardian-perspective-title">
      <div className="adaptive-panel-heading">
        <div><span className="eyebrow"><Scale size={13}/> 05 / GUARDIAN PERSPECTIVE LAB</span><h2 id="guardian-perspective-title">One situation. Three ways to think.</h2></div>
        <span className="adaptive-account-state">PRACTICE / NO SCORE</span>
      </div>
      <p className="adaptive-plan-summary">Compare how AEGIS, VEX and NULL approach the same hypothetical security situation. None is automatically right or wrong; the goal is to notice evidence, trade-offs and blind spots.</p>

      <div className="guardian-scenario-picker" role="group" aria-label="Choose a hypothetical scenario">
        {guardianPerspectiveScenarios.map((item, index) => <button key={item.id} type="button" aria-pressed={scenario.id === item.id} className={scenario.id === item.id ? "active" : ""} onClick={() => setScenarioId(item.id)}>
          <span>SCENARIO 0{index + 1}</span><strong>{item.title}</strong>
        </button>)}
      </div>

      <article className="guardian-scenario-brief" aria-live="polite">
        <span className="guardian-scenario-label">THE SITUATION</span>
        <h3>{scenario.title}</h3>
        <p>{scenario.summary}</p>
        <div className="guardian-scenario-evidence">
          <div><span><Eye size={12}/> WHAT WE KNOW</span><ul>{scenario.knownFacts.map((fact) => <li key={fact}>{fact}</li>)}</ul></div>
          <div><span><CircleHelp size={12}/> WHAT IS NOT ESTABLISHED</span><ul>{scenario.notEstablished.map((fact) => <li key={fact}>{fact}</li>)}</ul></div>
        </div>
      </article>

      <ScenarioEvidenceTimeline scenario={scenario}/>
      <EvidenceCorroborationWorkbench scenario={scenario}/>
      <EvidencePreservationPlanner scenario={scenario}/>
      <InvestigationHypothesisRegister scenario={scenario}/>
      <InvestigationDecisionTree scenario={scenario}/>
      <AttackSurfaceInvestigationSimulator scenario={scenario}/>
      <ThreatIntelligenceCorrelation scenario={scenario}/>
      <IncidentImpactAssessment scenario={scenario}/>
      <RootCauseAnalysisWorkspace scenario={scenario}/>
      <AutomatedInvestigationReport scenario={scenario}/>
      <IncidentResponsePlaybookBuilder scenario={scenario}/>
      <RecoveryOperationsSimulator scenario={scenario}/>
      <SecurityControlEffectivenessReview scenario={scenario}/>
      <DigitalForensicsWorkspace scenario={scenario}/>
      <SocAnalystSkillsPortfolio/>
      <IntegratedIncidentCapstone scenario={scenario}/>
      <SiemInvestigationLab/>
      <DetectionEngineeringWorkbench/>
      <ThreatHuntingHypothesisEngine/>
      <PurpleTeamDetectionValidation/>
      <AdvancedSocOperationsSimulation/>

      <div className="guardian-perspective-tabs" role="group" aria-label="Compare all Guardians or focus on one">
        <button type="button" aria-pressed={lensSelection === "compare"} className={lensSelection === "compare" ? "active" : ""} onClick={() => setLensSelection("compare")}>COMPARE ALL THREE</button>
        {guardianOrder.map((guardian) => {
          const Icon = icons[guardian.id];
          return <button key={guardian.id} type="button" aria-pressed={lensSelection === guardian.id} className={lensSelection === guardian.id ? "active" : ""} style={{ "--guardian-accent": guardian.color } as CSSProperties} onClick={() => setLensSelection(guardian.id)}>
            <Icon size={13}/>{guardian.name}
          </button>;
        })}
      </div>

      <div className={"guardian-perspective-cards" + (lensSelection !== "compare" ? " focused" : "")} aria-live="polite">
        {visibleGuardians.map((guardian) => {
          const perspective = scenario.perspectives[guardian.id];
          const Icon = icons[guardian.id];
          return <article className="guardian-perspective-card" key={guardian.id} style={{ "--guardian-accent": guardian.color } as CSSProperties}>
            <div className="guardian-perspective-card-heading"><Icon size={16}/><div><span>{guardian.faction}</span><h4>{guardian.name} · {guardian.title}</h4></div></div>
            <div><span>WHAT THIS LENS NOTICES</span><p>{perspective.focus}</p></div>
            <div><span>FIRST QUESTION</span><p>{perspective.firstQuestion}</p></div>
            <div><span>SAFE NEXT STEP</span><p>{perspective.safeNextStep}</p></div>
            <div className="guardian-perspective-blindspot"><span>POSSIBLE BLIND SPOT</span><p>{perspective.blindSpot}</p></div>
          </article>;
        })}
      </div>

      <div className="guardian-perspective-synthesis">
        <span><Scale size={12}/> A BALANCED WAY FORWARD</span>
        <ol>{scenario.synthesis.map((step) => <li key={step}>{step}</li>)}</ol>
      </div>
      <div className="guardian-perspective-reflection">
        <span>YOUR REFLECTION</span>
        <p>{scenario.reflectionPrompt}</p>
        <small>This is a practice reflection only. It does not change your saved Guardian, story choices, access, XP or leaderboard position.</small>
      </div>
      <EvidenceClassificationExercise scenario={scenario}/>
      <ProportionateResponseSimulator scenario={scenario}/>
      <ScenarioDebriefExport scenario={scenario}/>
      <ScenarioBriefingComposer scenario={scenario}/>
      <EnterpriseSiemArchitectureSimulator/>
      <AdvancedLogCorrelationEngine/>
      <UebaBehaviourAnalytics/>
      <IncidentEscalationCrisisCoordination/>
      <SocPerformanceMaturityAssessment/>
      <OpenDataChallengeForge/>
      <SecurityDataLakeRetention/>
      <ThreatIntelligenceEnrichment/>
      <VulnerabilityRiskPrioritisation/>
      <DetectionValidationLab/>
      <MultiTenantSocWorkspaces/>
      <RbacAuditGovernance/>
      <ExecutiveSecurityDashboard/>
      <EnterpriseSocCapstone/>
      <SoarApprovalWorkflow/>
      <DataBackedLabSuite/>
      <OpenResourceIntegrationHub/>
      <OpenRangeIntegrationConsole/>
      <RangeBlueprintDesigner/>
      <RangeOperationsConsole/>
      <OpenResourceExpansion/>
    </section>
  );
}

