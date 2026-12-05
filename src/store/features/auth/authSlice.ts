import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

export type AuthRole = "ADMIN" | "CUSTOMER";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  role: AuthRole;
  isVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type AuthCredentialsPayload = AuthUser & {
  accessToken?: string;
};

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  verificationToken: string | null;
  isAuthenticated: boolean;
  pendingVerificationEmail: string | null;
}

const STORAGE_KEY = "e_nursery_auth_user";
const TOKEN_STORAGE_KEY = "e_nursery_access_token";

const loadStoredUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.id && parsed.email && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const loadStoredToken = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
};

const initialUser = loadStoredUser();
const initialToken = loadStoredToken();

const initialState: AuthState = {
  user: initialUser,
  token: initialToken,
  verificationToken: null,
  isAuthenticated: Boolean(initialUser),
  pendingVerificationEmail: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthCredentialsPayload>) => {
      const { accessToken, ...user } = action.payload;
      state.user = user;
      state.isAuthenticated = true;
      state.pendingVerificationEmail = null;
      if (accessToken) {
        state.token = accessToken;
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        if (accessToken) {
          window.localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
        }
      }
    },
    setPendingVerificationEmail: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.pendingVerificationEmail = action.payload;
    },
    setVerificationToken: (state, action: PayloadAction<string | null>) => {
      state.verificationToken = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.verificationToken = null;
      state.isAuthenticated = false;
      state.pendingVerificationEmail = null;
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    },
  },
});

export const {
  setCredentials,
  setPendingVerificationEmail,
  setVerificationToken,
  logout,
} = authSlice.actions;

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectAccessToken = (state: RootState) => state.auth.token;
export const selectVerificationToken = (state: RootState) =>
  state.auth.verificationToken;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectUserRole = (state: RootState) => state.auth.user?.role;
export const selectPendingVerificationEmail = (state: RootState) =>
  state.auth.pendingVerificationEmail;

export const getDashboardPathByRole = (role?: AuthRole | null) =>
  role === "ADMIN" ? "/dashboard/admin/categories" : "/dashboard/customer";

export default authSlice.reducer;
