import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useGetMyProfileQuery } from "@/store/features/auth/authApi";
import {
  AuthRole,
  getDashboardPathByRole,
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/features/auth/authSlice";
import { useAppSelector } from "@/store/hooks";

interface RoleGuardProps {
  allowedRoles: AuthRole[];
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  children,
}) => {
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);

  useGetMyProfileQuery(undefined, { skip: !isAuthenticated });

  if (!isAuthenticated || !currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return (
      <Navigate
        to={getDashboardPathByRole(currentUser.role)}
        replace
      />
    );
  }

  return <>{children}</>;
};

export const DashboardRoleRedirect: React.FC = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={getDashboardPathByRole(currentUser.role)}
      replace
    />
  );
};
