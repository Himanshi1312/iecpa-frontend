import { ToastrService } from "ngx-toastr";

export interface ApiValidationMessage {
  field?: string;
  message: string;
}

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
  if (!errors) {
    return [];
  }

  if (typeof errors === "string") {
    return [{ field: fallbackField, message: errors }];
  }

  if (Array.isArray(errors)) {
    return errors.flatMap((item) => collectMessagesFromErrors(item, fallbackField));
  }

  if (!isRecord(errors)) {
    return [];
  }

  return Object.entries(errors).flatMap(([field, value]) => {
    if (Array.isArray(value)) {
      return value.flatMap((item) =>
        collectMessagesFromErrors(item, field)
      );
    }

    if (typeof value === "string") {
      return [{ field, message: value }];
    }

    if (
      isRecord(value) &&
      "message" in value &&
      typeof value["message"] === "string"
    ) {
      return [{ field, message: value["message"] }];
    }

    return collectMessagesFromErrors(value, field);
  });
}

function getErrorSources(payload: unknown): unknown[] {
  if (!isRecord(payload)) {
    return [payload];
  }

  return [
    payload,
    payload["error"],
    isRecord(payload["error"]) ? payload["error"]["error"] : undefined,
    isRecord(payload["error"]) ? payload["error"]["response"] : undefined,
    payload["response"],
    isRecord(payload["response"]) ? payload["response"]["error"] : undefined,
    payload["data"],
  ].filter((value) => value !== undefined);
}

export function extractApiValidationMessages(
  payload: unknown
): ApiValidationMessage[] {
  const validationMessages: ApiValidationMessage[] = [];
  const fallbackMessages: ApiValidationMessage[] = [];

  for (const source of getErrorSources(payload)) {
    if (typeof source === "string") {
      fallbackMessages.push({ message: source });
      continue;
    }

    if (Array.isArray(source)) {
      fallbackMessages.push(...collectMessagesFromErrors(source));
      continue;
    }

    if (!isRecord(source)) {
      continue;
    }

    if ("errors" in source) {
      validationMessages.push(...collectMessagesFromErrors(source["errors"]));
    }

    if ("validation_errors" in source) {
      validationMessages.push(
        ...collectMessagesFromErrors(source["validation_errors"])
      );
    }

    if ("message" in source && typeof source["message"] === "string") {
      fallbackMessages.push({ message: source["message"] });
    }
  }

  const messages = validationMessages.length > 0 ? validationMessages : fallbackMessages;

  return messages.filter(
    (item, index, list) =>
      index ===
      list.findIndex(
        (candidate) =>
          candidate.field === item.field && candidate.message === item.message
      )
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

  messages.forEach(({ message }) => {
    toastr.error(message, "Validation Error");
  });

  return true;
}
