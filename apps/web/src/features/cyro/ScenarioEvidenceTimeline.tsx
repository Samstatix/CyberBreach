import { useMemo, useState } from "react";
import { Clock3, Filter } from "lucide-react";
import type { ScenarioTimelineEvent, TimelineConfidence, GuardianPerspectiveScenario } from "./guardianPerspectiveLab";

type Props = { scenario: GuardianPerspectiveScenario };
type TimelineFilter = "all" | TimelineConfidence;

const filters: { value: TimelineFilter; label: string }[] = [
  { value: "all", label: "All records" },
  { value: "observed", label: "Observed" },
  { value: "reported", label: "Reported" },
  { value: "inferred", label: "Inferred" },
];

const confidenceLabels: Record<TimelineConfidence, string> = {
  observed: "OBSERVED",
  reported: "REPORTED",
  inferred: "INFERRED",
};

export default function ScenarioEvidenceTimeline({ scenario }: Props) {
  const [filter, setFilter] = useState<TimelineFilter>("all");
  const events = useMemo<ScenarioTimelineEvent[]>(
    () => scenario.timelineEvents
      .filter((event) => filter === "all" || event.confidence === filter)
      .slice()
      .sort((a, b) => a.sequence - b.sequence),
    [scenario, filter],
  );

  return (
    <section className="scenario-evidence-timeline" aria-labelledby="scenario-timeline-title">
      <div className="scenario-timeline-heading">
        <div><span className="eyebrow"><Clock3 size={13}/> EVIDENCE TIMELINE</span><h3 id="scenario-timeline-title">Put the records in context.</h3></div>
        <span className="adaptive-account-state">{scenario.timelineEvents.length} RECORDS</span>
      </div>
      <p>Review the sequence and the source behind each entry. A report time is not always the same as the time an underlying event began.</p>
      <div className="scenario-timeline-filters" role="group" aria-label="Filter timeline by evidence type">
        <span><Filter size={11}/> FILTER</span>
        {filters.map((item) => <button key={item.value} type="button" aria-pressed={filter === item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}
      </div>
      <ol className="scenario-timeline-list" aria-live="polite">
        {events.map((event) => <li key={event.id} className={"scenario-timeline-event " + event.confidence}>
          <span className="scenario-timeline-time">{event.timeLabel}</span>
          <div><strong>{event.event}</strong><small>{event.source}</small></div>
          <span className={"scenario-timeline-confidence " + event.confidence}>{confidenceLabels[event.confidence]}</span>
        </li>)}
      </ol>
      {events.length === 0 && <p className="scenario-timeline-empty">No timeline entries match this filter.</p>}
      <div className="scenario-timeline-gaps">
        <span>INVESTIGATION GAPS</span>
        <ul>{scenario.timelineGaps.map((gap) => <li key={gap}>{gap}</li>)}</ul>
      </div>
    </section>
  );
}
