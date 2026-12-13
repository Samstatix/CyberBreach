import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowLeft, Clock3, RefreshCw, Server, ShieldCheck, Square } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../../lib/supabase";

type RangeForgeTemplate = {
  template_id: string;
  display_name: string;
  description: string;
  max_session_minutes: number;
  enabled: boolean;
};

type RangeForgeStatus = {
  enabled: boolean;
  worker_ready: boolean;
  max_session_minutes: number;
  max_sessions_per_user: number;
  templates: RangeForgeTemplate[];
};

type RangeForgeSession = {
  id: string;
  template_id: string;
  template_name: string;
  state: "queued" | "provisioning" | "ready" | "terminating" | "terminated" | "failed";
  requested_minutes: number;
  created_at: string;
  updated_at: string;
  expires_at: string;
  terminated_at: string | null;
  failure_code: string | null;
  reused: boolean;
};

const activeStates = new Set(["queued", "provisioning", "ready", "terminating", "failed"]);
const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};
const stateLabel = (value: string) => value.replaceAll("_", " ").toUpperCase();

export default function RangeForgePage() {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState<RangeForgeStatus | null>(null);
  const [sessions, setSessions] = useState<RangeForgeSession[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [duration, setDuration] = useState(20);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busySessionId, setBusySessionId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async (showLoading = true) => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    if (showLoading) setLoading(true);
    setError("");

    const [statusResult, sessionResult] = await Promise.all([
      supabase.rpc("rangeforge_get_status"),
      supabase.rpc("rangeforge_list_sessions", { p_limit: 25 }),
    ]);

    if (statusResult.error || sessionResult.error) {
      const message = statusResult.error?.message || sessionResult.error?.message || "Could not load RangeForge.";
      setError(message);
      setLoading(false);
      return;
    }

    const nextStatus = statusResult.data as RangeForgeStatus;
    const nextSessions = (sessionResult.data || []) as RangeForgeSession[];
    const enabledTemplates = (nextStatus?.templates || []).filter((template) => template.enabled);

    setStatus(nextStatus);
    setSessions(nextSessions);
    setSelectedTemplate((current) =>
      enabledTemplates.some((template) => template.template_id === current)
        ? current
        : enabledTemplates[0]?.template_id || "",
    );
    setDuration((current) => Math.min(Math.max(1, current), nextStatus?.max_session_minutes || 60));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading) void load();
  }, [authLoading, load]);

  async function launchSession() {
    if (!supabase || !user || !status?.enabled || !status.worker_ready || !selectedTemplate) return;
    if (!Number.isInteger(duration) || duration < 1 || duration > maxDuration) {
      setError("Choose a valid session duration within the configured limit.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    const { data, error: launchError } = await supabase.rpc("rangeforge_create_session", {
      p_template_id: selectedTemplate,
      p_requested_minutes: duration,
      p_request_key: crypto.randomUUID(),
    });
    setBusy(false);

    if (launchError) {
      setError(launchError.message);
      return;
    }

    const result = data as RangeForgeSession;
    setNotice(result?.reused
      ? "Your previous launch request was recovered safely."
      : "Launch request queued. The worker must provision the environment before it becomes ready.");
    await load(false);
  }

  async function stopSession(session: RangeForgeSession) {
    if (!supabase || !user || busySessionId) return;
    setBusySessionId(session.id);
    setError("");
    setNotice("");

    const { error: stopError } = await supabase.rpc("rangeforge_terminate_session", {
      p_session_id: session.id,
    });

    setBusySessionId("");
    if (stopError) {
      setError(stopError.message);
      return;
    }

    setNotice(session.state === "failed"
      ? "Cleanup retry requested. Capacity remains reserved until the worker verifies teardown."
      : "Stop request accepted. The session will remain active until cleanup is verified.");
    await load(false);
  }

  const enabledTemplates = status?.templates.filter((template) => template.enabled) || [];
  const selected = enabledTemplates.find((template) => template.template_id === selectedTemplate);
  const maxDuration = Math.min(status?.max_session_minutes || 60, selected?.max_session_minutes || 60);
  useEffect(() => {
    setDuration((current) => Math.min(Math.max(1, current), maxDuration));
  }, [maxDuration]);
  const canLaunch = Boolean(status?.enabled && status.worker_ready && selected && !busy);

  if (authLoading) {
    return <section className="section-page"><p>Checking your account…</p></section>;
  }

  if (!user) {
    return (
      <section className="section-page rangeforge-page">
        <Link className="back-link" to="/labs"><ArrowLeft size={14} /> BACK TO LABS</Link>
        <div className="eyebrow">RANGEFORGE / HOSTED LAB SESSIONS</div>
        <h1>Sign in to manage lab sessions.</h1>
        <p className="section-description">Your hosted lab sessions are private and attached to your CyberBreach account.</p>
        <Link className="primary-button" to="/account">SIGN IN</Link>
      </section>
    );
  }

  if (!supabase) {
    return (
      <section className="section-page rangeforge-page">
        <Link className="back-link" to="/labs"><ArrowLeft size={14} /> BACK TO LABS</Link>
        <h1>Account services are not configured.</h1>
        <p className="section-description">Connect the Supabase project before using persistent RangeForge sessions.</p>
      </section>
    );
  }

  return (
    <section className="section-page rangeforge-page">
      <style>{[
        ".rangeforge-page .rf-panel{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:18px;margin:16px 0}",
        ".rangeforge-page .rf-panel h2{font-size:17px;margin:0 0 8px}",
        ".rangeforge-page .rf-muted{color:var(--text-2);font-size:13px;line-height:1.6}",
        ".rangeforge-page .rf-status{display:flex;align-items:center;gap:9px;margin:12px 0;padding:11px 13px;border:1px solid var(--border);border-radius:9px;background:var(--surface-0);font-size:12px}",
        ".rangeforge-page .rf-dot{width:8px;height:8px;border-radius:50%;background:#e1a64b;flex:none}",
        ".rangeforge-page .rf-dot.ready{background:#42b883}",
        ".rangeforge-page .rf-form{display:grid;grid-template-columns:minmax(0,1fr) 150px auto;gap:10px;align-items:end;margin-top:14px}",
        ".rangeforge-page .rf-form label{display:grid;gap:6px;color:var(--text-2);font-size:11px}",
        ".rangeforge-page .rf-form select,.rangeforge-page .rf-form input{width:100%;padding:10px;border:1px solid var(--border);border-radius:7px;background:var(--surface-0);color:var(--text-1)}",
        ".rangeforge-page .rf-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 13px;border:1px solid var(--border);border-radius:7px;background:var(--surface-2);color:var(--text-1);font-size:11px;font-weight:700;cursor:pointer}",
        ".rangeforge-page .rf-button.primary{background:var(--accent);border-color:var(--accent);color:#07131b}",
        ".rangeforge-page .rf-button:disabled{opacity:.45;cursor:not-allowed}",
        ".rangeforge-page .rf-message{padding:11px 13px;border-radius:8px;margin:12px 0;font-size:12px;line-height:1.5}",
        ".rangeforge-page .rf-error{border:1px solid #a94a4a;background:rgba(169,74,74,.1);color:var(--text-1)}",
        ".rangeforge-page .rf-notice{border:1px solid var(--border);background:var(--surface-0);color:var(--text-1)}",
        ".rangeforge-page .rf-session{border:1px solid var(--border);border-radius:10px;padding:14px;margin:10px 0;background:var(--surface-1)}",
        ".rangeforge-page .rf-session-head{display:flex;justify-content:space-between;gap:12px;align-items:center}",
        ".rangeforge-page .rf-session-head strong{font-size:13px}",
        ".rangeforge-page .rf-state{font-size:9px;letter-spacing:.08em;border:1px solid var(--border);border-radius:20px;padding:5px 8px;color:var(--text-2);white-space:nowrap}",
        ".rangeforge-page .rf-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}",
        ".rangeforge-page .rf-meta span{display:block;color:var(--text-2);font-size:10px;margin-bottom:4px}",
        ".rangeforge-page .rf-meta strong{font-size:11px;font-weight:600;overflow-wrap:anywhere}",
        ".rangeforge-page .rf-session-foot{display:flex;justify-content:space-between;align-items:center;gap:12px}",
        "@media(max-width:700px){.rangeforge-page .rf-form{grid-template-columns:1fr}.rangeforge-page .rf-meta{grid-template-columns:1fr 1fr}.rangeforge-page .rf-session-head{align-items:flex-start;flex-direction:column}}",
      ].join("")}</style>

      <Link className="back-link" to="/labs"><ArrowLeft size={14} /> BACK TO LABS</Link>
      <div className="eyebrow">RANGEFORGE / HOSTED LAB CONTROL PLANE</div>
      <h1>Manage your lab sessions.</h1>
      <p className="section-description">
        Request and monitor account-owned hosted environments. A session is not considered finished until the worker confirms cleanup.
      </p>

      {error && <div className="rf-message rf-error" role="alert">{error}</div>}
      {notice && <div className="rf-message rf-notice" role="status">{notice}</div>}

      <article className="rf-panel">
        <div className="eyebrow">RUNTIME AVAILABILITY</div>
        <div className="rf-status">
          <span className={"rf-dot" + (status?.enabled && status.worker_ready ? " ready" : "")} />
          <strong>
            {!status ? "Checking hosted runtime…" : !status.enabled
              ? "Hosted session requests disabled"
              : status.worker_ready ? "Hosted worker online" : "No healthy worker heartbeat"}
          </strong>
        </div>
        <p className="rf-muted">
          {!status?.enabled
            ? "The control plane is implemented and tested, but hosted launches are deliberately disabled until an isolated worker/provider is deployed, reviewed and approved. No virtual machines or containers will be started."
            : status.worker_ready
              ? "A trusted worker has reported readiness recently. Only templates explicitly enabled by the operator can be requested."
              : "The operator has enabled the policy, but no trusted worker has reported readiness in the last 90 seconds. Launches remain blocked until a healthy worker heartbeat is received."}
        </p>

        {loading ? (
          <p className="rf-muted">Loading session policy…</p>
        ) : (
          <>
            <div className="rf-meta">
              <div><span>MAX SESSION DURATION</span><strong>{status?.max_session_minutes ?? "—"} minutes</strong></div>
              <div><span>YOUR SESSION LIMIT</span><strong>{status?.max_sessions_per_user ?? "—"} active</strong></div>
              <div><span>ENABLED TEMPLATES</span><strong>{enabledTemplates.length}</strong></div>
            </div>

            {enabledTemplates.length > 0 ? (
              <div className="rf-form">
                <label>
                  Lab template
                  <select value={selectedTemplate} onChange={(event) => setSelectedTemplate(event.target.value)}>
                    {enabledTemplates.map((template) => (
                      <option key={template.template_id} value={template.template_id}>{template.display_name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Duration (minutes)
                  <input
                    type="number"
                    min={1}
                    max={maxDuration}
                    value={duration}
                    onChange={(event) => setDuration(Number(event.target.value))}
                  />
                </label>
                <button className="rf-button primary" type="button" disabled={!canLaunch} onClick={() => void launchSession()}>
                  <Server size={14} /> {busy ? "REQUESTING…" : "REQUEST LAB"}
                </button>
              </div>
            ) : (
              <p className="rf-muted">No lab templates are enabled. Disabled templates cannot be launched from the learner interface.</p>
            )}
          </>
        )}
      </article>

      <div className="section-heading">
        <div><div className="eyebrow">YOUR ENVIRONMENTS</div><h2>Session history</h2></div>
        <button className="rf-button" type="button" disabled={loading} onClick={() => void load()}>
          <RefreshCw size={13} /> REFRESH
        </button>
      </div>

      {loading ? (
        <div className="rf-panel"><p className="rf-muted">Loading your sessions…</p></div>
      ) : sessions.length === 0 ? (
        <div className="rf-panel">
          <Activity size={20} />
          <p className="rf-muted">You have no hosted lab sessions yet. Your session history will appear here after a launch request is accepted.</p>
        </div>
      ) : sessions.map((session) => (
        <article className="rf-session" key={session.id}>
          <div className="rf-session-head">
            <strong>{session.template_name || session.template_id}</strong>
            <span className="rf-state">{stateLabel(session.state)}</span>
          </div>
          <div className="rf-meta">
            <div><span>CREATED</span><strong>{formatDate(session.created_at)}</strong></div>
            <div><span>REQUESTED RUNTIME</span><strong>{session.requested_minutes} minutes</strong></div>
            <div><span>LEASE / DEADLINE</span><strong>{formatDate(session.expires_at)}</strong></div>
          </div>
          {session.failure_code && <p className="rf-muted">Failure status: {stateLabel(session.failure_code)}</p>}
          <div className="rf-session-foot">
            <span className="rf-muted">Session {session.id.slice(0, 8)} · {session.terminated_at ? "Ended " + formatDate(session.terminated_at) : "Not yet terminated"}</span>
            {activeStates.has(session.state) && (
              <button
                className="rf-button"
                type="button"
                disabled={Boolean(busySessionId) || session.state === "terminating"}
                onClick={() => void stopSession(session)}
              >
                <Square size={12} /> {busySessionId === session.id ? "SENDING…" : session.state === "failed" ? "RETRY CLEANUP" : "REQUEST STOP"}
              </button>
            )}
          </div>
        </article>
      ))}

      <div className="rf-panel">
        <div className="eyebrow">SAFETY GUARANTEES</div>
        <p className="rf-muted">
          Learners cannot access provider credentials or worker queues. Session ownership is checked by the database. Expired leases, failed provisioning and failed teardown do not silently release capacity; cleanup must be confirmed by the trusted worker.
        </p>
        <div className="rf-status"><ShieldCheck size={15} /> Synthetic PostgreSQL lifecycle tests pass; real provider isolation testing remains outstanding.</div>
        <div className="rf-status"><Clock3 size={15} /> A queued request is not proof that a virtual machine is running.</div>
      </div>
    </section>
  );
}
