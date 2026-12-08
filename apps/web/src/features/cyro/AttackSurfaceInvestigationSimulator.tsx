import { useEffect, useMemo, useState } from "react";
import { Activity, CheckCircle2, Shield, Target } from "lucide-react";
import type { GuardianPerspectiveScenario } from "./guardianPerspectiveLab";
import { getAttackSurfaceAssets } from "./attackSurfaceInvestigation";

type Props = { scenario: GuardianPerspectiveScenario };
type Review = { optionId: string; rationale: string; nextStep: string };
type AssetFilter = "all" | "unreviewed" | "reviewed";

export default function AttackSurfaceInvestigationSimulator({ scenario }: Props) {
  const assets = useMemo(() => getAttackSurfaceAssets(scenario.id), [scenario.id]);
  const [selectedAssetId, setSelectedAssetId] = useState(assets[0]?.id ?? "");
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [filter, setFilter] = useState<AssetFilter>("all");

  useEffect(() => {
    setSelectedAssetId(assets[0]?.id ?? "");
    setReviews({});
    setFilter("all");
  }, [scenario.id]);

  const visibleAssets = assets.filter((asset) => filter === "all" || (filter === "reviewed" ? Boolean(reviews[asset.id]) : !reviews[asset.id]));

  useEffect(() => {
    if (visibleAssets.length > 0 && !visibleAssets.some((asset) => asset.id === selectedAssetId)) {
      setSelectedAssetId(visibleAssets[0].id);
    }
  }, [filter, selectedAssetId, reviews]);
  const selectedAsset = assets.find((asset) => asset.id === selectedAssetId);
  const selectedReview = selectedAsset ? reviews[selectedAsset.id] : undefined;
  const selectedOption = selectedAsset?.options.find((option) => option.id === selectedReview?.optionId);
  const reviewedCount = assets.filter((asset) => Boolean(reviews[asset.id])).length;

  function recordReview(optionId: string) {
    if (!selectedAsset) return;
    const option = selectedAsset.options.find((item) => item.id === optionId);
    if (!option) return;
    setReviews((current) => ({ ...current, [selectedAsset.id]: { optionId, rationale: option.rationale, nextStep: option.nextStep } }));
  }

  function reset() {
    setReviews({});
    setFilter("all");
    setSelectedAssetId(assets[0]?.id ?? "");
  }

  if (assets.length === 0 || !selectedAsset) return null;

  return (
    <section className="attack-surface-investigation" aria-labelledby="attack-surface-investigation-title">
      <div className="attack-surface-heading">
        <div><span className="eyebrow"><Target size={13}/> 14 / ATTACK SURFACE INVESTIGATION</span><h3 id="attack-surface-investigation-title">Know the asset before judging the exposure.</h3></div>
        <span className="adaptive-account-state">{reviewedCount}/{assets.length} REVIEWED</span>
      </div>
      <p className="attack-surface-intro">Review a fictional asset inventory within the stated exercise scope. Distinguish expected exposure from unresolved questions, then choose a proportionate next check.</p>
      <div className="attack-surface-scope"><Shield size={13}/><span>EXERCISE SCOPE</span><strong>{scenario.title}</strong><small>Fictional inventory · no live discovery or scanning</small></div>
      <div className="attack-surface-toolbar" role="group" aria-label="Filter assets">
        {([{value:"all",label:"All assets"},{value:"unreviewed",label:"To review"},{value:"reviewed",label:"Reviewed"}] as const).map((item) => <button type="button" key={item.value} aria-pressed={filter === item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}
        <button type="button" className="attack-surface-reset" onClick={reset}>RESET</button>
      </div>
      <div className="attack-surface-layout">
        <nav className="attack-surface-assets" aria-label="Fictional asset inventory">
          {visibleAssets.map((asset) => <button type="button" key={asset.id} aria-pressed={selectedAssetId === asset.id} className={selectedAssetId === asset.id ? "active" : ""} onClick={() => setSelectedAssetId(asset.id)}>
            <span>{asset.assetType}</span><strong>{asset.name}</strong><small>{asset.owner}</small><em>{reviews[asset.id] ? <><CheckCircle2 size={10}/> REVIEWED</> : "AWAITING REVIEW"}</em>
          </button>)}
          {visibleAssets.length === 0 && <p>No assets match this filter.</p>}
        </nav>
        <article className="attack-surface-detail" aria-live="polite">
          <div className="attack-surface-detail-heading"><div><span>ASSET RECORD</span><h4>{selectedAsset.name}</h4></div><Activity size={15}/></div>
          <dl>
            <div><dt>OWNER</dt><dd>{selectedAsset.owner}</dd></div>
            <div><dt>SCOPE</dt><dd>{selectedAsset.scope}</dd></div>
            <div><dt>OBSERVED EXPOSURE</dt><dd>{selectedAsset.observedExposure}</dd></div>
            <div><dt>AVAILABLE EVIDENCE</dt><dd>{selectedAsset.evidence}</dd></div>
            <div><dt>STILL UNKNOWN</dt><dd>{selectedAsset.unknown}</dd></div>
          </dl>
          <div className="attack-surface-choice-group"><span>CHOOSE THE NEXT REVIEW ACTION</span>
            {selectedAsset.options.map((option) => <button type="button" key={option.id} aria-pressed={selectedReview?.optionId === option.id} className={selectedReview?.optionId === option.id ? "active" : ""} onClick={() => recordReview(option.id)}>{option.label}</button>)}
          </div>
          {selectedOption && <div className="attack-surface-feedback" role="status" aria-live="polite"><div><span>WHY THIS MATTERS</span><p>{selectedOption.rationale}</p></div><div><span>RECOMMENDED AUTHORISED NEXT STEP</span><p>{selectedOption.nextStep}</p></div></div>}
        </article>
      </div>
      <small className="attack-surface-boundary">Review choices are local to this page session and can be changed. They do not verify an asset, authorise a test, alter a real system or affect XP, Guardian identity or leaderboard position.</small>
    </section>
  );
}
