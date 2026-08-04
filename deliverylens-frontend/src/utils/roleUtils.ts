export type UserRole =
  | "PROJECT_MANAGER"
  | "TEAM_LEAD"
  | "TEAM_MEMBER";

export const getLoggedInUser = () => {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    return null;
  }
};

export const getLoggedInUserRole = (): UserRole | null => {
  const user = getLoggedInUser();

  return user?.role ?? null;
};

export const hasRole = (
  allowedRoles: UserRole[]
): boolean => {
  const userRole = getLoggedInUserRole();

  if (!userRole) {
    return false;
  }

  return allowedRoles.includes(userRole);
};

export const getLoggedInUserId = (): number | null => {
  const user = getLoggedInUser();

  return user?.id ?? null;
};

export const getLoggedInUserName = (): string => {
  const user = getLoggedInUser();

  if (!user) {
    return "Unknown user";
  }

  return `${user.firstName} ${user.lastName}`;
};