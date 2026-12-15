export type ApiErrorCode =
  | 'OTP_INVALID'
  | 'OTP_LOCKED'
  | 'OTP_RATE_LIMITED'
  | 'OTP_DELIVERY_UNAVAILABLE'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | string;

export interface ApiErrorDetail {
  loc?: (string | number)[];
  msg?: string;
  retry_after?: number;
  type?: string;
}

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  correlation_id?: string;
  details?: ApiErrorDetail[];
}

export interface ApiErrorPayload {
  error: ApiErrorBody;
}

export interface OtpRequestResponse {
  challenge_id: string;
  expires_at: string;
  next_resend_at: string;
  dev_code: string | null;
}

export interface AuthTokens {
  access: string;
  refresh: string;
  scope: string;
}

export interface OtpVerifyResponse {
  user_id: string;
  is_new_user: boolean;
  profile_complete: boolean;
  tokens: AuthTokens;
}

export type GenderApiValue = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export interface PassengerProfileResponse {
  phone: string;
  full_name: string | null;
  email: string | null;
  gender: GenderApiValue | null;
  profile_complete: boolean;
}

export interface PassengerProfileUpdateInput {
  full_name: string;
  email?: string | null;
  gender?: GenderApiValue | null;
}

export interface DeviceRegistrationInput {
  platform: 'ios' | 'android';
  push_token: string | null;
  notifications_enabled: boolean;
  device_name: string | null;
}

export interface DeviceRegistrationResponse {
  installation_id: string;
  platform: string;
  notifications_enabled: boolean;
  has_push_token: boolean;
  device_name: string | null;
  last_seen_at: string;
}

export interface AuthMeResponse {
  id: string;
  phone: string;
  full_name: string | null;
  profile_complete: boolean;
  status?: string;
}
