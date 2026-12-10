import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "../components/layout/AppShell";
import CyroAssistant from "../components/cyro/CyroAssistant";
import { useAuth } from "../features/auth/AuthProvider";
import PublicLandingPage from "../features/public/PublicLandingPage";
import OnboardingGate from "../features/onboarding/OnboardingGate";

function PublicEntry(){const {user,loading}=useAuth();if(loading)return <div className="cb-onboarding cb-onboarding-loading"><p>CONNECTING TO CYBERBREACH...</p></div>;return user?<Navigate to="/dashboard" replace/>:<PublicLandingPage/>;}

const DashboardPage=lazy(()=>import("../features/dashboard/DashboardPage"));
const CTFArenaPage=lazy(()=>import("../features/ctf/CTFArenaPage"));
const FoundationsArcadePage=lazy(()=>import("../features/academy/FoundationsArcadePage"));
const AcademyPage=lazy(()=>import("../features/academy/AcademyPage"));
const PythonWorkshopPage=lazy(()=>import("../features/academy/PythonWorkshopPage"));
const OpenResourceLibraryPage=lazy(()=>import("../features/academy/OpenResourceLibraryPage"));
const OpenLabPlaybooksPage=lazy(()=>import("../features/academy/OpenLabPlaybooksPage"));
const OpenToolchainForgePage=lazy(()=>import("../features/academy/OpenToolchainForgePage"));
const OpenEcosystemPage=lazy(()=>import("../features/academy/OpenEcosystemPage"));
const DockerLabFactoryPage=lazy(()=>import("../features/academy/DockerLabFactoryPage"));
const PythonAutomationStudioPage=lazy(()=>import("../features/academy/PythonAutomationStudioPage"));
const EvidencePackVaultPage=lazy(()=>import("../features/academy/EvidencePackVaultPage"));
const DetectionRuleStudioPage=lazy(()=>import("../features/academy/DetectionRuleStudioPage"));
const ProgrammingPathwaysPage=lazy(()=>import("../features/academy/ProgrammingPathwaysPage"));
const PhaseRoadmapPage=lazy(()=>import("../features/academy/PhaseRoadmapPage"));
const SqlWorkshopPage=lazy(()=>import("../features/academy/SqlWorkshopPage"));
const ExpertRangePage=lazy(()=>import("../features/academy/ExpertRangePage"));
const Phase501To550LabPage=lazy(()=>import("../features/academy/Phase501To550LabPage"));
const Phase551To700LabPage=lazy(()=>import("../features/academy/Phase551To700LabPage"));
const LearningPathFinderPage=lazy(()=>import("../features/academy/LearningPathFinderPage"));
const CTFCategoryPage=lazy(()=>import("../features/ctf/CTFCategoryPage"));
const ChallengePage=lazy(()=>import("../features/ctf/ChallengePage"));
const LabsPage=lazy(()=>import("../features/labs/LabsPage"));
const AcademyCoursePage=lazy(()=>import("../features/academy/AcademyCoursePage"));
const AcademyLessonPage=lazy(()=>import("../features/academy/AcademyLessonPage"));
const PhishingHunterPage=lazy(()=>import("../features/academy/PhishingHunterPage"));
const TerminalSimulatorPage=lazy(()=>import("../features/labs/TerminalSimulatorPage"));
const NetworkingFoundationsLabPage=lazy(()=>import("../features/labs/NetworkingFoundationsLabPage"));
const LinuxFoundationsLabPage=lazy(()=>import("../features/labs/LinuxFoundationsLabPage"));
const LinuxAdministrationSecurityPage=lazy(()=>import("../features/labs/LinuxAdministrationSecurityPage"));
const LinuxPrivilegeDefensePage=lazy(()=>import("../features/labs/LinuxPrivilegeDefensePage"));
const LinuxIncidentResponsePage=lazy(()=>import("../features/labs/LinuxIncidentResponsePage"));
const WindowsFoundationsPage=lazy(()=>import("../features/labs/WindowsFoundationsPage"));
const PowerShellDefensivePage=lazy(()=>import("../features/labs/PowerShellDefensivePage"));
const ActiveDirectoryPage=lazy(()=>import("../features/labs/ActiveDirectoryPage"));
const WindowsServerGpoPage=lazy(()=>import("../features/labs/WindowsServerGpoPage"));
const WindowsThreatHuntingPage=lazy(()=>import("../features/labs/WindowsThreatHuntingPage"));
const WindowsIncidentResponsePage=lazy(()=>import("../features/labs/WindowsIncidentResponsePage"));
const WindowsMemoryForensicsPage=lazy(()=>import("../features/labs/WindowsMemoryForensicsPage"));
const CloudIdentityPage=lazy(()=>import("../features/labs/CloudIdentityPage"));
const CloudPosturePage=lazy(()=>import("../features/labs/CloudPosturePage"));
const CloudAuditInvestigationPage=lazy(()=>import("../features/labs/CloudAuditInvestigationPage"));
const DevSecOpsSupplyChainPage=lazy(()=>import("../features/labs/DevSecOpsSupplyChainPage"));
const GrcRiskManagementPage=lazy(()=>import("../features/labs/GrcRiskManagementPage"));
const LabWorkbenchPage=lazy(()=>import("../features/labs/LabWorkbenchPage"));
const InteractiveMissionPage=lazy(()=>import("../features/labs/InteractiveMissionPage"));
const ProfessionalMissionEnginePage=lazy(()=>import("../features/labs/ProfessionalMissionEnginePage"));
const PurpleTeamOperationsPage=lazy(()=>import("../features/labs/PurpleTeamOperationsPage"));
const ThreatHuntingEngineeringPage=lazy(()=>import("../features/labs/ThreatHuntingEngineeringPage"));
const MalwareAnalysisPage=lazy(()=>import("../features/labs/MalwareAnalysisPage"));
const DigitalForensicsPage=lazy(()=>import("../features/labs/DigitalForensicsPage"));
const IncidentResponsePage=lazy(()=>import("../features/labs/IncidentResponsePage"));
const ThreatIntelligencePage=lazy(()=>import("../features/labs/ThreatIntelligencePage"));
const IdentityZeroTrustPage=lazy(()=>import("../features/labs/IdentityZeroTrustPage"));
const CloudSecurityPage=lazy(()=>import("../features/labs/CloudSecurityPage"));
const SecurityAutomationPage=lazy(()=>import("../features/labs/SecurityAutomationPage"));
const CompanyWorkspacePage=lazy(()=>import("../features/company/CompanyWorkspacePage"));
const CompanyRiskRegisterPage=lazy(()=>import("../features/company/CompanyRiskRegisterPage"));
const CompanyEvidenceRegisterPage=lazy(()=>import("../features/company/CompanyEvidenceRegisterPage"));
const CompanyIncidentManagementPage=lazy(()=>import("../features/company/CompanyIncidentManagementPage"));
const CompanyAssetInventoryPage=lazy(()=>import("../features/company/CompanyAssetInventoryPage"));
const CompanyVulnerabilityPage=lazy(()=>import("../features/company/CompanyVulnerabilityPage"));
const CompanyVulnerabilityIntelPage=lazy(()=>import("../features/company/CompanyVulnerabilityIntelPage"));
const CompanyAttackSurfacePage=lazy(()=>import("../features/company/CompanyAttackSurfacePage"));
const CompanySocAnalyticsPage=lazy(()=>import("../features/company/CompanySocAnalyticsPage"));
const CompanyThreatHuntingPage=lazy(()=>import("../features/company/CompanyThreatHuntingPage"));
const CompanyCompliancePage=lazy(()=>import("../features/company/CompanyCompliancePage"));
const CompanySecurityExceptionsPage=lazy(()=>import("../features/company/CompanySecurityExceptionsPage"));
const CompanySecurityPosturePage=lazy(()=>import("../features/company/CompanySecurityPosturePage"));
const CompanyOperationsCommandCenterPage=lazy(()=>import("../features/company/CompanyOperationsCommandCenterPage"));
const CompanySocAlertsPage=lazy(()=>import("../features/company/CompanySocAlertsPage"));
const CompanyEventSourcesPage=lazy(()=>import("../features/company/CompanyEventSourcesPage"));
const CompanySiemIntegrationsPage=lazy(()=>import("../features/company/CompanySiemIntegrationsPage"));
const CompanyEdrIntegrationsPage=lazy(()=>import("../features/company/CompanyEdrIntegrationsPage"));
const CompanyDetectionRulesPage=lazy(()=>import("../features/company/CompanyDetectionRulesPage"));
const CompanyCorrelationRulesPage=lazy(()=>import("../features/company/CompanyCorrelationRulesPage"));
const CompanyThreatIntelligencePage=lazy(()=>import("../features/company/CompanyThreatIntelligencePage"));
const CompanyResponsePlaybooksPage=lazy(()=>import("../features/company/CompanyResponsePlaybooksPage"));
const AccountPage=lazy(()=>import("../features/auth/AccountPage"));
const OperationsPage=lazy(()=>import("../features/operations/OperationsPage"));
const CommunityPage=lazy(()=>import("../features/community/CommunityPage"));
const CommunityEventsPage=lazy(()=>import("../features/community/CommunityEventsPage"));
const ResearchPage=lazy(()=>import("../features/research/ResearchPage"));
const ProgressionPage=lazy(()=>import("../features/progression/ProgressionPage"));
const ChroniclePage=lazy(()=>import("../features/story/ChroniclePage"));
const CampaignPage=lazy(()=>import("../features/story/CampaignPage"));
const InvestigationBoardPage=lazy(()=>import("../features/story/InvestigationBoardPage"));
const PortfolioPage=lazy(()=>import("../features/progression/PortfolioPage"));
const AdaptiveLearningPage=lazy(()=>import("../features/cyro/AdaptiveLearningPage"));
const TeamOperationsPage=lazy(()=>import("../features/story/TeamOperationsPage"));
const FinalCampaignPage=lazy(()=>import("../features/story/FinalCampaignPage"));
const CommandCenterPage=lazy(()=>import("../features/dashboard/CommandCenterPage"));
const BattleArenaPage=lazy(()=>import("../features/battles/BattleArenaPage"));
const FactionCommandPage=lazy(()=>import("../features/factions/FactionCommandPage"));
const FactionHQPage=lazy(()=>import("../features/factions/FactionHQPage"));

function PageLoading(){return <section className="section-page"><div className="eyebrow">CYBERBREACH</div><p>Loading this learning area…</p></section>;}

export default function App(){
 return <><Suspense fallback={<PageLoading/>}><Routes>
  <Route index element={<PublicEntry/>}/>
  <Route element={<OnboardingGate><AppShell/></OnboardingGate>}>
  <Route path="dashboard" element={<DashboardPage/>}/>
  <Route path="account" element={<AccountPage/>}/>
  <Route path="company" element={<CompanyWorkspacePage/>}/>
  <Route path="company/risks" element={<CompanyRiskRegisterPage/>}/>
  <Route path="company/evidence" element={<CompanyEvidenceRegisterPage/>}/>
  <Route path="company/incidents" element={<CompanyIncidentManagementPage/>}/>
  <Route path="company/assets" element={<CompanyAssetInventoryPage/>}/>
  <Route path="company/vulnerabilities" element={<CompanyVulnerabilityPage/>}/>
  <Route path="company/vulnerability-intelligence" element={<CompanyVulnerabilityIntelPage/>}/>
  <Route path="company/attack-surface" element={<CompanyAttackSurfacePage/>}/>
  <Route path="company/soc-analytics" element={<CompanySocAnalyticsPage/>}/>
  <Route path="company/threat-hunting" element={<CompanyThreatHuntingPage/>}/>
  <Route path="company/compliance" element={<CompanyCompliancePage/>}/>
  <Route path="company/security-exceptions" element={<CompanySecurityExceptionsPage/>}/>
  <Route path="company/security-posture" element={<CompanySecurityPosturePage/>}/>
  <Route path="company/operations-center" element={<CompanyOperationsCommandCenterPage/>}/>
  <Route path="company/alerts" element={<CompanySocAlertsPage/>}/>
  <Route path="company/event-sources" element={<CompanyEventSourcesPage/>}/>
  <Route path="company/siem-integrations" element={<CompanySiemIntegrationsPage/>}/>
  <Route path="company/edr-integrations" element={<CompanyEdrIntegrationsPage/>}/>
  <Route path="company/detection-rules" element={<CompanyDetectionRulesPage/>}/>
  <Route path="company/correlation-rules" element={<CompanyCorrelationRulesPage/>}/>
  <Route path="company/threat-intelligence" element={<CompanyThreatIntelligencePage/>}/>
  <Route path="company/response-playbooks" element={<CompanyResponsePlaybooksPage/>}/>
  <Route path="academy" element={<AcademyPage/>}/>
  <Route path="academy/starting-point" element={<LearningPathFinderPage/>}/>
  <Route path="academy/python-workshop" element={<PythonWorkshopPage/>}/>
  <Route path="academy/open-resources" element={<OpenResourceLibraryPage/>}/>
  <Route path="academy/open-lab-playbooks" element={<OpenLabPlaybooksPage/>}/>
  <Route path="academy/toolchain-forge" element={<OpenToolchainForgePage/>}/>
  <Route path="academy/open-ecosystem" element={<OpenEcosystemPage/>}/>
  <Route path="academy/docker-lab-factory" element={<DockerLabFactoryPage/>}/>
  <Route path="academy/python-automation-studio" element={<PythonAutomationStudioPage/>}/>
  <Route path="academy/evidence-pack-vault" element={<EvidencePackVaultPage/>}/>
  <Route path="academy/detection-rule-studio" element={<DetectionRuleStudioPage/>}/>
  <Route path="academy/programming" element={<ProgrammingPathwaysPage/>}/>
  <Route path="academy/roadmap-401-500" element={<PhaseRoadmapPage/>}/>
  <Route path="academy/sql-workshop" element={<SqlWorkshopPage/>}/>
  <Route path="academy/expert-range" element={<ExpertRangePage/>}/>
  <Route path="academy/phases-501-550" element={<Phase501To550LabPage/>}/>
  <Route path="academy/phases-551-700" element={<Phase551To700LabPage/>}/>
  <Route path="academy/courses/:courseId" element={<AcademyCoursePage/>}/>
  <Route path="academy/lessons/:lessonId" element={<AcademyLessonPage/>}/>
  <Route path="academy/phishing-hunter" element={<PhishingHunterPage/>}/>
  <Route path="operations" element={<OperationsPage/>}/>
  <Route path="ctf" element={<CTFArenaPage/>}/>
  <Route path="ctf/foundations-arcade" element={<FoundationsArcadePage/>}/>
  <Route path="ctf/challenge/:slug" element={<ChallengePage/>}/>
  <Route path="ctf/:category" element={<CTFCategoryPage/>}/>
  <Route path="labs" element={<LabsPage/>}/>
  <Route path="labs/linux-terminal" element={<TerminalSimulatorPage/>}/>
  <Route path="labs/networking-foundations" element={<NetworkingFoundationsLabPage/>}/>
  <Route path="labs/linux-foundations" element={<LinuxFoundationsLabPage/>}/>
  <Route path="labs/linux-administration" element={<LinuxAdministrationSecurityPage/>}/>
  <Route path="labs/linux-privilege-defense" element={<LinuxPrivilegeDefensePage/>}/>
  <Route path="labs/linux-incident-response" element={<LinuxIncidentResponsePage/>}/>
  <Route path="labs/windows-foundations" element={<WindowsFoundationsPage/>}/>
  <Route path="labs/powershell-defensive" element={<PowerShellDefensivePage/>}/>
  <Route path="labs/active-directory-security" element={<ActiveDirectoryPage/>}/>
  <Route path="labs/windows-server-gpo" element={<WindowsServerGpoPage/>}/>
  <Route path="labs/windows-threat-hunting" element={<WindowsThreatHuntingPage/>}/>
  <Route path="labs/windows-incident-response" element={<WindowsIncidentResponsePage/>}/>
  <Route path="labs/windows-memory-forensics" element={<WindowsMemoryForensicsPage/>}/>
  <Route path="labs/cloud-identity-security" element={<CloudIdentityPage/>}/>
  <Route path="labs/cloud-security-posture" element={<CloudPosturePage/>}/>
  <Route path="labs/cloud-audit-investigation" element={<CloudAuditInvestigationPage/>}/>
  <Route path="labs/devsecops-supply-chain" element={<DevSecOpsSupplyChainPage/>}/>
  <Route path="labs/grc-risk-management" element={<GrcRiskManagementPage/>}/>
  <Route path="labs/missions" element={<InteractiveMissionPage/>}/>
  <Route path="labs/professional-missions" element={<ProfessionalMissionEnginePage/>}/>
  <Route path="labs/purple-team" element={<PurpleTeamOperationsPage/>}/>
  <Route path="labs/threat-hunting" element={<ThreatHuntingEngineeringPage/>}/>
  <Route path="labs/malware-analysis" element={<MalwareAnalysisPage/>}/>
  <Route path="labs/digital-forensics" element={<DigitalForensicsPage/>}/>
  <Route path="labs/incident-response" element={<IncidentResponsePage/>}/>
  <Route path="labs/threat-intelligence" element={<ThreatIntelligencePage/>}/>
  <Route path="labs/identity-zero-trust" element={<IdentityZeroTrustPage/>}/>
  <Route path="labs/cloud-security" element={<CloudSecurityPage/>}/>
  <Route path="labs/security-automation" element={<SecurityAutomationPage/>}/>
  <Route path="labs/workbench" element={<LabWorkbenchPage/>}/>
  <Route path="progression" element={<ProgressionPage/>}/>
  <Route path="chronicle" element={<ChroniclePage/>}/>
  <Route path="campaign" element={<CampaignPage/>}/>
  <Route path="investigation" element={<InvestigationBoardPage/>}/>
  <Route path="portfolio" element={<PortfolioPage/>}/>
  <Route path="learning-plan" element={<AdaptiveLearningPage/>}/>
  <Route path="team-operations" element={<TeamOperationsPage/>}/>
  <Route path="final-campaign" element={<FinalCampaignPage/>}/>
  <Route path="command-center" element={<CommandCenterPage/>}/>
  <Route path="battles" element={<BattleArenaPage/>}/>
  <Route path="factions" element={<FactionCommandPage/>}/>
  <Route path="hq" element={<FactionHQPage/>}/>
  <Route path="community" element={<CommunityPage/>}/>
  <Route path="community/events" element={<CommunityEventsPage/>}/>
  <Route path="research" element={<ResearchPage/>}/>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Route></Routes></Suspense><CyroAssistant /></>;
}
