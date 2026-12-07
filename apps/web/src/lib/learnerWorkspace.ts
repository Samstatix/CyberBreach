import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";
import { mergeLearnerWorkspacePayload, type LearnerWorkspaceKey } from "./learnerWorkspaceModel";

export type LearnerWorkspaceSyncState = "local" | "syncing" | "synced" | "error";

type WorkspaceRow<T> = {
  payload: T;
  revision: number;
  updatedAt: string | null;
};

type JournalState<T> = {
  scope: string;
  records: T;
  revision: number;
  ready: boolean;
  dirty: boolean;
  syncState: LearnerWorkspaceSyncState;
  error: string;
};

type UseLearnerWorkspaceOptions<T> = {
  userId?: string;
  workspaceKey: LearnerWorkspaceKey;
  storageKey: string;
  initialValue: T;
  validate: (value: unknown) => T;
};

function readLocal<T>(storageKey: string, validate: (value: unknown) => T, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(storageKey);
    return raw === null ? fallback : validate(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

function writeLocal<T>(storageKey: string, value: T) {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // The remote workspace remains available when local storage is blocked or full.
  }
}

function samePayload<T>(left: T, right: T): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function hasRecords(value: unknown): boolean {
  return Array.isArray(value) && value.length > 0;
}

function asWorkspaceRow<T>(value: unknown, validate: (value: unknown) => T): WorkspaceRow<T> | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.revision !== "number" || !Number.isInteger(row.revision) || row.revision < 1) return null;
  return {
    payload: validate(row.payload),
    revision: row.revision,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
  };
}

async function saveWithConflictMerge<T>(
  workspaceKey: LearnerWorkspaceKey,
  initialPayload: T,
  initialRevision: number,
  validate: (value: unknown) => T,
): Promise<WorkspaceRow<T>> {
  if (!supabase) throw new Error("Account synchronization is not configured.");

  let payload = validate(initialPayload);
  let revision = initialRevision;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data, error } = await supabase.rpc("save_my_learner_workspace", {
      p_workspace_key: workspaceKey,
      p_payload: payload,
      p_expected_revision: revision,
    });
    if (error) throw error;

    const response = data as Record<string, unknown> | null;
    if (response?.saved === true) {
      const row = asWorkspaceRow<T>(response, validate);
      if (!row) throw new Error("The workspace save returned an invalid record.");
      return row;
    }

    if (response?.conflict === true) {
      const remote = asWorkspaceRow<T>(response.record, validate);
      if (!remote) throw new Error("The latest workspace revision could not be read.");
      const merged = mergeLearnerWorkspacePayload(workspaceKey, payload, remote.payload, validate);
      if (samePayload(merged, remote.payload)) return remote;
      payload = merged;
      revision = remote.revision;
      continue;
    }

    throw new Error("The workspace save could not be confirmed.");
  }

  throw new Error("This workspace changed repeatedly on another device. Retry synchronization.");
}

export function useLearnerWorkspace<T>({
  userId,
  workspaceKey,
  storageKey,
  initialValue,
  validate,
}: UseLearnerWorkspaceOptions<T>) {
  const scope = userId ? `account:${userId}` : "guest";
  const cloudEnabled = Boolean(userId && supabase);
  const [retryCount, setRetryCount] = useState(0);
  const [journal, setJournal] = useState<JournalState<T>>(() => ({
    scope,
    records: readLocal(storageKey, validate, initialValue),
    revision: 0,
    ready: !cloudEnabled,
    dirty: false,
    syncState: cloudEnabled ? "syncing" : "local",
    error: "",
  }));
  const latestRef = useRef(journal);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    latestRef.current = journal;
  }, [journal]);

  useEffect(() => {
    let active = true;
    const startingLocal = readLocal(storageKey, validate, initialValue);
    const initialState: JournalState<T> = {
      scope,
      records: startingLocal,
      revision: 0,
      ready: !cloudEnabled,
      dirty: false,
      syncState: cloudEnabled ? "syncing" : "local",
      error: "",
    };
    latestRef.current = initialState;
    setJournal(initialState);

    if (!cloudEnabled || !supabase) return;

    async function hydrate() {
      try {
        const { data, error } = await supabase!.rpc("get_my_learner_workspace", {
          p_workspace_key: workspaceKey,
        });
        if (error) throw error;
        if (!active) return;
        const rows = Array.isArray(data) ? data as unknown[] : [];
        const rawRow = rows.find((item) =>
          Boolean(item) && typeof item === "object" &&
          (item as Record<string, unknown>).workspace_key === workspaceKey
        );
        const remote = asWorkspaceRow<T>(rawRow, validate);
        const latestLocal = latestRef.current.scope === scope
          ? latestRef.current.records
          : startingLocal;
        const localNow = readLocal(storageKey, validate, initialValue);
        const localMerged = mergeLearnerWorkspacePayload(workspaceKey, latestLocal, localNow, validate);
        const merged = remote
          ? mergeLearnerWorkspacePayload(workspaceKey, localMerged, remote.payload, validate)
          : localMerged;
        const dirty = remote
          ? !samePayload(merged, remote.payload)
          : hasRecords(merged);
        const next: JournalState<T> = {
          scope,
          records: merged,
          revision: remote?.revision ?? 0,
          ready: true,
          dirty,
          syncState: dirty ? "syncing" : "synced",
          error: "",
        };
        writeLocal(storageKey, merged);
        latestRef.current = next;
        if (active) setJournal(next);
      } catch (error) {
        if (!active) return;
        const current = latestRef.current.scope === scope
          ? latestRef.current
          : initialState;
        const next: JournalState<T> = {
          ...current,
          scope,
          ready: true,
          dirty: false,
          syncState: "error",
          error: error instanceof Error ? error.message : "Your workspace could not be synchronized.",
        };
        latestRef.current = next;
        if (active) setJournal(next);
      }
    }

    void hydrate();
    return () => { active = false; };
  }, [scope, storageKey, workspaceKey, validate, initialValue, cloudEnabled, retryCount]);

  useEffect(() => {
    if (!cloudEnabled || !supabase || !journal.ready || !journal.dirty || journal.scope !== scope) return;
    let active = true;
    const snapshot = journal.records;
    const expectedRevision = journal.revision;
    const timer = window.setTimeout(() => {
      const task = saveQueueRef.current.then(() =>
        saveWithConflictMerge(workspaceKey, snapshot, expectedRevision, validate)
      );
      saveQueueRef.current = task.then(() => undefined, () => undefined);

      void task.then((saved) => {
        if (!active) return;
        const current = latestRef.current;
        if (current.scope !== scope) return;
        const merged = mergeLearnerWorkspacePayload(workspaceKey, current.records, saved.payload, validate);
        const dirty = !samePayload(merged, saved.payload);
        const next: JournalState<T> = {
          ...current,
          records: merged,
          revision: saved.revision,
          ready: true,
          dirty,
          syncState: dirty ? "syncing" : "synced",
          error: "",
        };
        writeLocal(storageKey, merged);
        latestRef.current = next;
        setJournal(next);
      }).catch((error: unknown) => {
        if (!active) return;
        const current = latestRef.current;
        if (current.scope !== scope) return;
        const next: JournalState<T> = {
          ...current,
          dirty: false,
          syncState: "error",
          error: error instanceof Error ? error.message : "Your changes remain local; synchronization failed.",
        };
        latestRef.current = next;
        setJournal(next);
      });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [journal.records, journal.revision, journal.dirty, journal.ready, journal.scope, scope, storageKey, workspaceKey, validate, cloudEnabled]);

  useEffect(() => {
    function restoreFromAnotherTab(event: StorageEvent) {
      if (event.key !== storageKey) return;
      const incoming = readLocal(storageKey, validate, initialValue);
      const current = latestRef.current;
      if (current.scope !== scope) return;
      const merged = mergeLearnerWorkspacePayload(workspaceKey, current.records, incoming, validate);
      const dirty = cloudEnabled && !samePayload(merged, current.records);
      const next: JournalState<T> = {
        ...current,
        records: merged,
        dirty: current.dirty || dirty,
        syncState: cloudEnabled && (current.dirty || dirty) ? "syncing" : current.syncState,
      };
      latestRef.current = next;
      setJournal(next);
    }
    window.addEventListener("storage", restoreFromAnotherTab);
    return () => window.removeEventListener("storage", restoreFromAnotherTab);
  }, [scope, storageKey, workspaceKey, validate, initialValue, cloudEnabled]);

  const updateRecords = useCallback((updater: (current: T) => T) => {
    const current = latestRef.current;
    const base = current.scope === scope ? current.records : readLocal(storageKey, validate, initialValue);
    const records = validate(updater(base));
    const next: JournalState<T> = {
      scope,
      records,
      revision: current.scope === scope ? current.revision : 0,
      ready: true,
      dirty: cloudEnabled,
      syncState: cloudEnabled ? "syncing" : "local",
      error: "",
    };
    writeLocal(storageKey, records);
    latestRef.current = next;
    setJournal(next);
  }, [scope, storageKey, validate, initialValue, cloudEnabled]);

  const retrySync = useCallback(() => {
    if (!cloudEnabled) return;
    const current = latestRef.current;
    const next: JournalState<T> = {
      ...(current.scope === scope ? current : {
        scope,
        records: readLocal(storageKey, validate, initialValue),
        revision: 0,
        ready: false,
        dirty: false,
        syncState: "syncing" as const,
        error: "",
      }),
      ready: false,
      dirty: false,
      syncState: "syncing",
      error: "",
    };
    latestRef.current = next;
    setJournal(next);
    setRetryCount((count) => count + 1);
  }, [cloudEnabled, scope, storageKey, validate, initialValue]);

  const visibleJournal = journal.scope === scope
    ? journal
    : {
        scope,
        records: readLocal(storageKey, validate, initialValue),
        revision: 0,
        ready: !cloudEnabled,
        dirty: false,
        syncState: cloudEnabled ? "syncing" as const : "local" as const,
        error: "",
      };

  return {
    records: visibleJournal.records,
    updateRecords,
    syncState: visibleJournal.syncState,
    syncError: visibleJournal.error,
    retrySync,
    isCloudEnabled: cloudEnabled,
  };
}
