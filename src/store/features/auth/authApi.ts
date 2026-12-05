import { baseApi } from "@/store/api/baseApi";
import {
  AuthCredentialsPayload,
  AuthUser,
  logout,
  setCredentials,
  setPendingVerificationEmail,
  setVerificationToken,
} from "./authSlice";

export type OtpPurpose =
  | "SIGN_UP"
  | "LOGIN"
  | "RESET_PASSWORD"
  | "FORGOT_PASSWORD";

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
  purpose: OtpPurpose;
}

export interface ResendOtpPayload {
  email: string;
  purpose: OtpPurpose;
}

export interface ForgotPasswordSendOtpPayload {
  email: string;
}

export interface ForgotPasswordResetPayload {
  password: string;
  confirmPassword: string;
}

export interface UpdateMyProfileArgs {
  name: string;
  avatarFile?: File | null;
}

export interface ResetPasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export const extractApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (!error || typeof error !== "object") return fallback;
  const errObj = error as {
    data?: { message?: string; errorMessages?: Array<{ message?: string }> };
    error?: string;
    message?: string;
  };
  if (errObj.data?.message) return errObj.data.message;
  if (errObj.data?.errorMessages?.[0]?.message) {
    return errObj.data.errorMessages[0].message;
  }
  if (errObj.error) return errObj.error;
  if (errObj.message) return errObj.message;
  return fallback;
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    registerUser: builder.mutation<ApiResponse<unknown>, RegisterPayload>({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(setPendingVerificationEmail(arg.email));
        } catch {
          // Handled by caller UI
        }
      },
    }),

    verifyOtp: builder.mutation<
      ApiResponse<{ verificationToken?: string } | unknown>,
      VerifyOtpPayload
    >({
      query: (body) => ({
        url: "/auth/verify-otp",
        method: "POST",
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (arg.purpose === "SIGN_UP") {
            dispatch(setPendingVerificationEmail(null));
          } else if (
            arg.purpose === "RESET_PASSWORD" ||
            arg.purpose === "FORGOT_PASSWORD"
          ) {
            const payload = data?.data as
              | { verificationToken?: string }
              | undefined;
            if (payload?.verificationToken) {
              dispatch(setVerificationToken(payload.verificationToken));
            }
          }
        } catch {
          // Handled by caller UI
        }
      },
    }),

    resendOtp: builder.mutation<ApiResponse<unknown>, ResendOtpPayload>({
      query: (body) => ({
        url: "/auth/resend-otp",
        method: "POST",
        body,
      }),
    }),

    loginUser: builder.mutation<
      ApiResponse<AuthCredentialsPayload>,
      LoginPayload
    >({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) {
            dispatch(setCredentials(data.data));
          }
        } catch {
          // Handled by caller UI
        }
      },
      invalidatesTags: ["AuthUser", "Profile"],
    }),

    sendForgotPasswordOtp: builder.mutation<
      ApiResponse<unknown>,
      ForgotPasswordSendOtpPayload
    >({
      query: (body) => ({
        url: "/auth/forgot-password/send-otp",
        method: "POST",
        body,
      }),
    }),

    forgotPasswordReset: builder.mutation<
      ApiResponse<unknown>,
      ForgotPasswordResetPayload
    >({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "PATCH",
        body,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(setVerificationToken(null));
        } catch {
          // Handled by caller UI
        }
      },
    }),

    sendResetPasswordOtp: builder.mutation<ApiResponse<unknown>, void>({
      query: () => ({
        url: "/auth/me/password/request-otp",
        method: "POST",
      }),
    }),

    resetPassword: builder.mutation<ApiResponse<unknown>, ResetPasswordPayload>(
      {
        query: (body) => ({
          url: "/auth/me/password",
          method: "PATCH",
          body,
        }),
        async onQueryStarted(_, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;
            dispatch(setVerificationToken(null));
          } catch {
            // Handled by caller UI
          }
        },
      },
    ),

    getMyProfile: builder.query<ApiResponse<AuthUser>, void>({
      query: () => "/users/me",
      providesTags: ["AuthUser", "Profile"],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) {
            dispatch(setCredentials(data.data));
          }
        } catch (err) {
          const status = (err as { error?: { status?: number } })?.error
            ?.status;
          if (status === 401 || status === 403) {
            dispatch(logout());
          }
        }
      },
    }),

    updateMyProfile: builder.mutation<
      ApiResponse<AuthUser>,
      UpdateMyProfileArgs
    >({
      query: ({ name, avatarFile }) => {
        const formData = new FormData();
        formData.append("data", JSON.stringify({ name: name.trim() }));
        if (avatarFile) {
          formData.append("profileImage", avatarFile);
        }
        return {
          url: "/users/me",
          method: "PATCH",
          body: formData,
        };
      },
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) {
            dispatch(setCredentials(data.data));
          }
        } catch {
          // Handled by caller UI
        }
      },
      invalidatesTags: ["AuthUser", "Profile"],
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useLoginUserMutation,
  useSendForgotPasswordOtpMutation,
  useForgotPasswordResetMutation,
  useSendResetPasswordOtpMutation,
  useResetPasswordMutation,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
} = authApi;
