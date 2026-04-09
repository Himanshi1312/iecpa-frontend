import { ToastrService } from "ngx-toastr";
import { AbstractControl, FormGroup } from "@angular/forms";
import { HttpErrorResponse } from "@angular/common/http";

// ─────────────────────────────────────────────────────────────
//  Types & Interfaces
// ─────────────────────────────────────────────────────────────

export interface ApiValidationMessage {
  field?: string;
  message: string;
}

/** Normalized shape every API call should strive for. */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

/** Distinct outcomes handleApiError can signal back to the caller. */
export type ApiErrorKind =
  | 'validation'       // 422 — field errors applied to form
  | 'email_unverified' // 403 with unverified-email payload
  | 'unauthorized'     // 401/419 — handled by interceptor; re-thrown
  | 'server'           // 500+
  | 'generic';         // anything else

// ─────────────────────────────────────────────────────────────
//  Internal helpers
// ─────────────────────────────────────────────────────────────

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function formatFieldName(field: string): string {
  return field
    .replace(/[._]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function collectMessagesFromErrors(
  errors: unknown,
  fallbackField?: string
): ApiValidationMessage[] {
  if (!errors) return [];

  if (typeof errors === "string") {
    return [{ field: fallbackField, message: errors }];
  }

  if (Array.isArray(errors)) {
    return errors.flatMap((item) => collectMessagesFromErrors(item, fallbackField));
  }

  if (!isRecord(errors)) return [];

  return Object.entries(errors).flatMap(([field, value]) => {
    if (Array.isArray(value)) {
      return value.flatMap((item) => collectMessagesFromErrors(item, field));
    }
    if (typeof value === "string") {
      return [{ field, message: value }];
    }
    if (isRecord(value) && "message" in value && typeof value["message"] === "string") {
      return [{ field, message: value["message"] }];
    }
    return collectMessagesFromErrors(value, field);
  });
}

function getErrorSources(payload: unknown): unknown[] {
  if (!isRecord(payload)) return [payload];
  return [
    payload,
    payload["error"],
    isRecord(payload["error"]) ? payload["error"]["error"] : undefined,
    isRecord(payload["error"]) ? payload["error"]["response"] : undefined,
    payload["response"],
    isRecord(payload["response"]) ? payload["response"]["error"] : undefined,
    payload["data"],
  ].filter((v) => v !== undefined);
}

/** When backend sends errors at the top level (not nested under `errors` key). */
function extractFlatErrors(body: Record<string, unknown>): Record<string, string[]> | undefined {
  const flat: Record<string, string[]> = {};
  let found = false;
  for (const [key, value] of Object.entries(body)) {
    if (key === 'message') continue;
    if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
      flat[key] = value as string[];
      found = true;
    }
  }
  return found ? flat : undefined;
}

// ─────────────────────────────────────────────────────────────
//  Existing public API (kept for backward compat)
// ─────────────────────────────────────────────────────────────

export function extractApiValidationMessages(payload: unknown): ApiValidationMessage[] {
  const validationMessages: ApiValidationMessage[] = [];
  const fallbackMessages: ApiValidationMessage[] = [];

  for (const source of getErrorSources(payload)) {
    if (typeof source === "string") { fallbackMessages.push({ message: source }); continue; }
    if (Array.isArray(source)) { fallbackMessages.push(...collectMessagesFromErrors(source)); continue; }
    if (!isRecord(source)) continue;

    if ("errors" in source) validationMessages.push(...collectMessagesFromErrors(source["errors"]));
    if ("validation_errors" in source) validationMessages.push(...collectMessagesFromErrors(source["validation_errors"]));
    if ("message" in source && typeof source["message"] === "string") {
      fallbackMessages.push({ message: source["message"] });
    }
  }

  const messages = validationMessages.length > 0 ? validationMessages : fallbackMessages;
  return messages.filter(
    (item, index, list) =>
      index === list.findIndex((c) => c.field === item.field && c.message === item.message)
  );
}

export function showApiValidationErrors(
  toastr: ToastrService,
  payload: unknown,
  fallbackMessage: string,
  fallbackTitle = "Error"
): boolean {
  const messages = extractApiValidationMessages(payload);
  if (messages.length === 0) {
    toastr.error(fallbackMessage, fallbackTitle);
    return false;
  }
  messages.forEach(({ message }) => toastr.error(message, "Validation Error"));
  return true;
}

// ─────────────────────────────────────────────────────────────
//  New helpers
// ─────────────────────────────────────────────────────────────

/**
 * Maps a 422 `errors` bag from the API onto Angular reactive-form controls.
 * Each key is a form-control name; the first message in its array is stored
 * as `{ serverError: msg }` so templates can display it with `errors?.['serverError']`.
 */
export function applyFormErrors(form: FormGroup, errors: Record<string, string[]>): void {
  Object.entries(errors).forEach(([field, messages]) => {
    const control: AbstractControl | null = form.get(field);
    const msg = Array.isArray(messages) ? messages[0] : String(messages);
    if (control) {
      control.setErrors({ serverError: msg });
      control.markAsTouched();
    }
  });
}

/**
 * Single-entry-point error handler for HTTP errors in components.
 *
 * | Status        | Behaviour                                                          |
 * |---------------|--------------------------------------------------------------------|
 * | 422           | Extracts errors bag → applyFormErrors (if form) + field toasts     |
 * | 403 email_unverified | Returns 'email_unverified' — caller shows verification banner |
 * | 403 other     | Shows forbidden toastr                                             |
 * | 401/419       | Returns 'unauthorized' (interceptor already handles redirect)      |
 * | 500+          | Generic server-error toastr + console.error                        |
 * | other         | Message toastr from response body + console.error                  |
 */
/**
 * Single-entry-point error handler for HTTP errors in components.
 * 
 * Now handles both HttpErrorResponse (from .error branch) and 
 * plain API objects (from .next branch when success is false).
 */
export function handleApiError(
  toastr: ToastrService,
  error: HttpErrorResponse | Record<string, any> | unknown,
  form?: FormGroup
): ApiErrorKind {
  let status = 0;
  let rawBody: any = null;

  if (error instanceof HttpErrorResponse) {
    status = error.status;
    const body = error.error;
    // Angular may deliver error.error as a string if Content-Type is missing — parse defensively
    rawBody = typeof body === 'string' ? (() => { try { return JSON.parse(body); } catch { return {}; } })() : body;
    console.log('[handleApiError] HttpErrorResponse Body:', rawBody);
  } else if (isRecord(error)) {
    // This handles the case where we call handleApiError with a plain response object
    // typically from the .next branch when response.success is false.
    status = 200; 
    rawBody = error;
    console.log('[handleApiError] Plain Object Body:', rawBody);
  } else {
    console.error('Unexpected error type:', error);
    toastr.error('An unexpected error occurred. Please try again.', 'Error');
    return 'generic';
  }

  // 1. Check for Validation Errors (typically status 422, but we check bag existence)
  const errors: Record<string, string[]> | undefined =
    isRecord(rawBody) && isRecord(rawBody['errors'])
      ? (rawBody['errors'] as Record<string, string[]>)
      : isRecord(rawBody) && !('errors' in rawBody)
        ? extractFlatErrors(rawBody)
        : undefined;

  if (errors && Object.keys(errors).length > 0) {
    if (form) applyFormErrors(form, errors);
    showApiValidationErrors(toastr, rawBody, 'Validation failed.', 'Validation Error');
    return 'validation';
  }

  // 2. Handle 403 — Forbidden or Email Unverified
  if (status === 403) {
    const reason: string =
      isRecord(rawBody) && typeof rawBody['reason'] === 'string' ? rawBody['reason'] : '';
    if (reason === 'email_unverified' || (isRecord(rawBody) && rawBody['email_unverified'])) {
      return 'email_unverified';
    }
    const msg = (isRecord(rawBody) && typeof rawBody['message'] === 'string')
      ? rawBody['message']
      : 'You are not authorised to perform this action.';
    console.error('403 Forbidden:', msg);
    toastr.error(msg, 'Forbidden');
    return 'generic';
  }

  // 3. Handle 401/419 — Unauthorized / Session Expired
  if (status === 401 || status === 419) {
    const msg = (isRecord(rawBody) && typeof rawBody['message'] === 'string')
      ? rawBody['message']
      : status === 419 ? 'Your session has expired. Please log in again.' : 'Invalid credentials.';
    toastr.error(msg, 'Authentication Error');
    return 'unauthorized';
  }

  // 4. Handle logical failure (success: false) or other non-200 statuses
  if (status >= 500) {
    console.error('Server error:', status);
    toastr.error('A server error occurred. Please try again later.', 'Server Error');
    return 'server';
  }

  // Generic fallback using the 'message' field from the response
  const message = (isRecord(rawBody) && typeof rawBody['message'] === 'string')
    ? rawBody['message']
    : (error instanceof HttpErrorResponse ? error.message : 'An unexpected error occurred.');
  
  // If we identify this as a known failure (either status != 200 or success === false)
  if (status !== 200 || (isRecord(rawBody) && rawBody['success'] === false)) {
    toastr.error(message, 'Error');
    return 'generic';
  }

  return 'generic';
}
