import type { ReactNode } from "react";

import {
  getLoggedInUserRole,
  type UserRole,
} from "../../utils/roleUtils";

interface HasRoleProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

const HasRole = ({
  allowedRoles,
  children,
}: HasRoleProps) => {
  const userRole =
    getLoggedInUserRole();

  if (
    !userRole ||
    !allowedRoles.includes(
      userRole
    )
  ) {
    return null;
  }

  return <>{children}</>;
};

export default HasRole;