export type WorkflowTriggerType = "manual" | "automatic";

export type WorkflowStatus = "planned" | "ready" | "disabled";

export type WorkflowRunStatus =
  | "queued"
  | "running"
  | "waiting_for_human"
  | "succeeded"
  | "failed"
  | "cancelled";

export interface WorkflowDefinition<TInput = unknown> {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  allowedTriggers: WorkflowTriggerType[];
  inputSchemaVersion: number;
  validateInput: (input: unknown) => input is TInput;
}

export interface WorkflowRun<TInput = unknown> {
  id: string;
  workflowId: string;
  status: WorkflowRunStatus;
  trigger: WorkflowTriggerType;
  triggeredBy: string;
  input: TInput;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowStepResult {
  stepId: string;
  status: "succeeded" | "failed" | "waiting_for_human";
  startedAt: string;
  completedAt?: string;
  safeSummary?: string;
  errorCode?: string;
}
