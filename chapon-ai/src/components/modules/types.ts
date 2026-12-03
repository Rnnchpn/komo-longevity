import type { Snapshot } from "@/server/snapshot";

export interface Actions {
  submit(instruction: string): Promise<boolean>;
  drive(missionId: string): void;
  cancel(missionId: string): Promise<void>;
  decide(approvalId: string, decision: "approved" | "rejected", note?: string): Promise<void>;
  addKnowledge(input: { domain: string; statement: string; status: string; sensitivity: string }): Promise<boolean>;
  setKnowledgeStatus(id: string, status: string): Promise<void>;
  openMission(missionId: string): void;
  driving: ReadonlySet<string>;
  busy: boolean;
}

export interface ModuleProps {
  snap: Snapshot;
  actions: Actions;
}
