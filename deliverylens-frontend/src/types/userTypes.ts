export type UserRole =
  | "PROJECT_MANAGER"
  | "TEAM_LEAD"
  | "TEAM_MEMBER";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}