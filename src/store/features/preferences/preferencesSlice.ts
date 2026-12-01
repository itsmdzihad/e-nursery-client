import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

export interface DashboardPreferences {
  lowStockThreshold: number;
  emailOrderAlerts: boolean;
  emailPaymentAlerts: boolean;
}

const PREFS_KEY = "e_nursery_admin_preferences";

const loadPreferences = (): DashboardPreferences => {
  if (typeof window === "undefined") {
    return {
      lowStockThreshold: 5,
      emailOrderAlerts: true,
      emailPaymentAlerts: true,
    };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) {
      return {
        lowStockThreshold: 5,
        emailOrderAlerts: true,
        emailPaymentAlerts: true,
      };
    }
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;
    return {
      lowStockThreshold: Number(parsed.lowStockThreshold) || 5,
      emailOrderAlerts: parsed.emailOrderAlerts ?? true,
      emailPaymentAlerts: parsed.emailPaymentAlerts ?? true,
    };
  } catch {
    return {
      lowStockThreshold: 5,
      emailOrderAlerts: true,
      emailPaymentAlerts: true,
    };
  }
};

const initialState: DashboardPreferences = loadPreferences();

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    updatePreferences: (
      state,
      action: PayloadAction<Partial<DashboardPreferences>>,
    ) => {
      const next = { ...state, ...action.payload };
      state.lowStockThreshold = next.lowStockThreshold;
      state.emailOrderAlerts = next.emailOrderAlerts;
      state.emailPaymentAlerts = next.emailPaymentAlerts;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      }
    },
  },
});

export const { updatePreferences } = preferencesSlice.actions;
export const selectAdminPreferences = (state: RootState) => state.preferences;

export default preferencesSlice.reducer;
