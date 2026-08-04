import type { ApiErrorResponse } from "../types/projectTaskTypes";

export const extractErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  const responseData = (error as any)?.response?.data as
    | ApiErrorResponse
    | undefined;

  if (!responseData) {
    return fallback;
  }

  if (typeof responseData.message === "string") {
    return responseData.message;
  }

  if (typeof responseData.message === "object") {
    return Object.values(responseData.message).join(", ");
  }

  return fallback;
};
