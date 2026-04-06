import { inject } from "@angular/core";
import { DetailAccessGuard } from "../guards/detail-access.guard";

export abstract class ProtectedDetailPage {
  protected readonly detailAccessGuard = inject(DetailAccessGuard);

  isLoading = true;
  isRedirecting = false;

  protected startLoading(): void {
    this.isLoading = true;
    this.isRedirecting = false;
  }

  protected stopLoading(): void {
    this.isLoading = false;
  }

  protected canViewProfile(
    item: any,
    options: { requirePayment?: boolean } = {}
  ): boolean {
    return this.detailAccessGuard.canViewProfile(item, options);
  }

  protected redirectInactive(fallbackRoute: string, message: string): null {
    if (this.isRedirecting) {
      return null;
    }

    this.isRedirecting = true;
    this.isLoading = false;
    this.detailAccessGuard.redirectBackWithFlash(fallbackRoute, message);
    return null;
  }

  protected compactFields(fields: Array<any | null>): any[] {
    return fields.filter((field): field is any => field !== null);
  }

  protected textField(label: string, value: any): any | null {
    const formatted = this.formatValue(value);
    const isEmail = label.toLowerCase().includes("email");
    return formatted === "Not provided" ? null : { 
      label, 
      value: formatted, 
      kind: isEmail ? "email" : "text",
      href: isEmail ? `mailto:${formatted.trim()}` : undefined
    };
  }

  protected idField(label: string, value: any): any | null {
    const formatted = this.formatId(value);
    return formatted === "Not provided" ? null : { label, value: formatted, kind: "text" };
  }

  protected phoneField(label: string, number: any, countryMeta?: any): any | null {
    const formatted = this.formatPhone(number, countryMeta);
    if (formatted === "Not provided") {
      return null;
    }

    const cleanPhone = formatted.replace(/[\s()\--]/g, "");
    
    let href = `tel:${cleanPhone}`;
    let kind = "mobile";
    if (label.toLowerCase().includes("whatsapp")) {
      href = `https://wa.me/${cleanPhone.replace("+", "")}`;
      kind = "whatsapp";
    }

    return { label, value: formatted, kind, href };
  }

  protected linkField(label: string, value: any): any | null {
    const formatted = this.formatValue(value);
    return formatted === "Not provided" ? null : { label, value: formatted, kind: "link", href: formatted.trim() };
  }

  private formatValue(value: any): string {
    if (value === null || value === undefined || value === "") {
      return "Not provided";
    }

    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    return String(value);
  }

  private formatId(value: any): string {
    return value === null || value === undefined || value === ""
      ? "Not provided"
      : `#${value}`;
  }

  private formatPhone(number: any, countryMeta?: any): string {
    const dialCode = this.extractDialCode(countryMeta);
    const phone = this.formatValue(number);

    if (phone === "Not provided") {
      return phone;
    }

    return dialCode ? `${dialCode} ${phone}` : phone;
  }

  private extractDialCode(meta: any): string | null {
    if (!meta) {
      return null;
    }

    let code: string | null = null;

    if (typeof meta === "string") {
      try {
        const parsed = JSON.parse(meta);
        code = parsed?.dialCode ? String(parsed.dialCode) : null;
      } catch {
        return null;
      }
    } else if (typeof meta === "object" && meta.dialCode) {
      code = String(meta.dialCode);
    }

    if (!code) {
      return null;
    }

    return code.startsWith("+") ? code : `+${code}`;
  }
}
