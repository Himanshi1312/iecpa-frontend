import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";

export interface PhoneParts {
  raw: string;
  dialCode: string;
  digits: string;
}

export interface CountryCodeValue {
  dialCode: string;
  countryCode?: string;
  iso2?: string;
  name?: string;
  [key: string]: any;
}

function normalizeDialCode(value: any): string {
  const dialCode =
    value?.dialCode ??
    value?.countryCode?.dialCode ??
    (typeof value === "string" && value.trim().startsWith("+") ? value : "");

  if (!dialCode) {
    return "";
  }

  const text = String(dialCode).trim();
  return text.startsWith("+") ? text : `+${text.replace(/^\+/, "")}`;
}

export function normalizeCountryCodeValue(value: any): CountryCodeValue | null {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    const dialCode = normalizeDialCode({ dialCode: value });
    return dialCode ? { dialCode } : null;
  }

  const dialCode = normalizeDialCode(value);
  const countryCode = String(
    value?.countryCode ?? value?.iso2 ?? value?.country_code ?? value?.countryIso ?? ""
  )
    .trim()
    .toLowerCase();

  const normalized: CountryCodeValue = {
    ...value,
    dialCode,
  };

  if (countryCode) {
    normalized.countryCode = countryCode;
    normalized.iso2 = countryCode;
  }

  return normalized.dialCode || normalized.countryCode || normalized.iso2 ? normalized : null;
}

export function getCountryISOFromCountryCode(value: any): string {
  const countryCode = normalizeCountryCodeValue(value);
  return String(countryCode?.countryCode ?? countryCode?.iso2 ?? "").trim().toLowerCase();
}

export function extractPhoneParts(value: any): PhoneParts {
  const raw = String(
    value?.nationalNumber ??
      value?.number ??
      value?.e164Number ??
      value?.internationalNumber ??
      value ??
      ""
  ).trim();

  return {
    raw,
    dialCode: normalizeDialCode(value),
    digits: raw.replace(/\D/g, ""),
  };
}

export function createPhoneLengthValidator(
  minDigits = 7,
  maxDigits = 15
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    const { digits } = extractPhoneParts(value);

    if (!digits) {
      return { phoneLength: { min: minDigits, max: maxDigits, actual: 0 } };
    }

    if (digits.length < minDigits || digits.length > maxDigits) {
      return {
        phoneLength: {
          min: minDigits,
          max: maxDigits,
          actual: digits.length,
        },
      };
    }

    return null;
  };
}

export interface PhoneCountryCodeRule {
  phoneControlName: string;
  codeControlName: string;
  label: string;
}

export function syncPhoneCountryCode(
  form: FormGroup,
  phoneControlName: string,
  codeControlName: string,
  metaControlName?: string
): string {
  const phoneControl = form.get(phoneControlName);
  const codeControl = form.get(codeControlName);
  const metaControl = metaControlName ? form.get(metaControlName) : null;

  if (!phoneControl || !codeControl) {
    return "";
  }

  const nextPhoneCode = normalizeCountryCodeValue(phoneControl.value);
  const existingCode = normalizeCountryCodeValue(metaControl?.value || codeControl.value);
  const nextCode = nextPhoneCode || existingCode || null;

  codeControl.setValue(nextCode?.dialCode || "", { emitEvent: false });
  codeControl.updateValueAndValidity({ emitEvent: false });
  if (metaControl) {
    metaControl.setValue(nextCode, { emitEvent: false });
    metaControl.updateValueAndValidity({ emitEvent: false });
  }

  return nextCode?.dialCode || "";
}

export function getMissingPhoneCountryCodeMessage(
  form: FormGroup,
  rules: PhoneCountryCodeRule[]
): string | null {
  for (const rule of rules) {
    const phoneValue = form.get(rule.phoneControlName)?.value;
    const codeValue = normalizeCountryCodeValue(form.get(rule.codeControlName)?.value);

    if (phoneValue && !codeValue?.dialCode) {
      return `${rule.label} country code is not present.`;
    }
  }

  return null;
}

export interface PhoneValidationRule {
  required: boolean;
  minDigits?: number;
  maxDigits?: number;
}

export function applyPhoneValidationState(
  control: AbstractControl | null,
  rule: PhoneValidationRule
): void {
  if (!(control instanceof FormControl)) {
    return;
  }

  const value = control.value;
  const { digits } = extractPhoneParts(value);
  const minDigits = rule.minDigits ?? 7;
  const maxDigits = rule.maxDigits ?? 15;

  if (!value) {
    control.setErrors(rule.required ? { required: true } : null);
    return;
  }

  if (!digits || digits.length < minDigits || digits.length > maxDigits) {
    control.setErrors({
      phoneLength: {
        min: minDigits,
        max: maxDigits,
        actual: digits.length,
      },
    });
    return;
  }

  control.setErrors(null);
}
