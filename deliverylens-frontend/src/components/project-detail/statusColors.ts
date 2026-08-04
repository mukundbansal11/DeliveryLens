import type { ChipProps } from "@mui/material";

type ChipColor = ChipProps["color"];

export const projectStatusColor: Record<string, ChipColor> = {
  PLANNED: "default",
  IN_PROGRESS: "info",
  ON_HOLD: "warning",
  COMPLETED: "success",
  CANCELLED: "error",
};

export const taskStatusColor: Record<string, ChipColor> = {
  TODO: "default",
  IN_PROGRESS: "info",
  BLOCKED: "error",
  COMPLETED: "success",
};

export const milestoneStatusColor: Record<string, ChipColor> = {
  NOT_STARTED: "default",
  IN_PROGRESS: "info",
  COMPLETED: "success",
  DELAYED: "error",
};

export const priorityColor: Record<string, ChipColor> = {
  LOW: "default",
  MEDIUM: "info",
  HIGH: "warning",
  CRITICAL: "error",
};

export const blockerStatusColor: Record<string, ChipColor> = {
  OPEN: "warning",
  RESOLVED: "success",
};

export const changeRequestStatusColor: Record<string, ChipColor> = {
  SUBMITTED: "default",
  ASSESSED: "info",
  APPROVED: "success",
  REJECTED: "error",
};
