import type { LearnerWorkspaceSyncState } from "../../lib/learnerWorkspace";

type LearnerWorkspaceStatusProps = {
  state: LearnerWorkspaceSyncState;
  cloudEnabled: boolean;
  error?: string;
  onRetry: () => void;
};

export function LearnerWorkspaceStatus({
  state,
  cloudEnabled,
  error = "",
  onRetry,
}: LearnerWorkspaceStatusProps) {
  const message = state === "syncing"
    ? "SYNCING YOUR LEARNER WORKSPACE…"
    : state === "synced"
      ? "ACCOUNT WORKSPACE UP TO DATE · CONTINUE WHEN YOU SIGN IN ON ANOTHER DEVICE"
      : state === "error"
        ? "SYNC ISSUE · YOUR CURRENT BROWSER COPY IS PRESERVED"
        : cloudEnabled
          ? "SAVED LOCALLY · WAITING FOR ACCOUNT SYNC"
          : "LOCAL-ONLY WORKSPACE · SIGN IN WITH ACCOUNT SYNC ENABLED TO USE OTHER DEVICES";

  return (
    <p className="learner-workspace-status" role="status" aria-live="polite">
      <span>{message}</span>
      {state === "error" && <>
        {error && <small>{error}</small>}
        <button type="button" onClick={onRetry}>RETRY SYNC</button>
      </>}
    </p>
  );
}
