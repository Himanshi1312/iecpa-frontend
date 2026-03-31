import { AbstractControl, FormArray, FormGroup } from "@angular/forms";

export interface ValidationIssue {
  field: string;
  errorKey: string;
  reason: string;
}

function buildReason(
  errorKey: string,
  errorValue: any
): string {
  switch (errorKey) {
    case "required":
      return "required";
    case "email":
      return "invalid email";
    case "minlength":
      return `minimum length ${errorValue?.requiredLength ?? 0}`;
    case "maxlength":
      return `maximum length ${errorValue?.requiredLength ?? 0}`;
    case "pattern":
      return "invalid pattern";
    case "phoneLength":
      return `digits must be between ${errorValue?.min ?? 0} and ${errorValue?.max ?? 0}`;
    case "invalidType":
      return "invalid file type";
    case "maxSizeExceeded":
      return "file too large";
    default:
      return "invalid";
  }
}

function collectInvalidIssues(
  control: AbstractControl,
  path: string[] = []
): ValidationIssue[] {
  if (control instanceof FormGroup) {
    return Object.entries(control.controls).flatMap(([childName, childControl]) =>
      collectInvalidIssues(childControl, [...path, childName])
    );
  }

  if (control instanceof FormArray) {
    return control.controls.flatMap((childControl, index) =>
      collectInvalidIssues(childControl, [...path, String(index)])
    );
  }

  if (!control.invalid) {
    return [];
  }

  const field = path.join(".");
  const errors = control.errors ?? {};

  return Object.entries(errors).map(([errorKey, errorValue]) => ({
    field,
    errorKey,
    reason: buildReason(errorKey, errorValue),
  }));
}

export function getValidationIssues(control: AbstractControl): ValidationIssue[] {
  return collectInvalidIssues(control).filter((issue) => Boolean(issue.field));
}
