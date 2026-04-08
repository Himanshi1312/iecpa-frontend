import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  ValidationErrors,
} from "@angular/forms";
import { Observable, of } from "rxjs";
import { catchError, map, shareReplay, startWith, tap } from "rxjs/operators";
import { Dashboard } from "../../../services/dashboard-services/dashboard";
import { Payment as PaymentService } from "../../../services/payment-services/payment";
import { environment } from "../../../../environments/environment";
import { ToastrService } from "ngx-toastr";
import { Router } from "@angular/router";
import { storageUrl } from "../../../shared/utils/asset-url";
import { GlobalLoaderService } from "../../../shared/services/global-loader.service";
import { CryptoUtils } from "../../../shared/utils/crypto.utils";

declare const paypal: any;

@Component({
  selector: "app-payment",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./payment.html",
  styleUrls: ["./payment.css"],
})
export class Payment implements OnInit, AfterViewInit, AfterViewChecked {
  private readonly clientId = environment.PAYPAL_CLIENT_ID;
  private readonly defaultAmount = "10.00";
  private readonly maxReceiptSize = 5 * 1024 * 1024;
  private readonly allowedReceiptTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  @Input() amount = this.defaultAmount;
  @Input() referenceId?: string;

  @ViewChild("paypalContainer", { static: false })
  paypalContainer!: ElementRef<HTMLDivElement>;

  @ViewChild("receiptFileInput", { static: false })
  receiptFileInput?: ElementRef<HTMLInputElement>;

  bankDetail$!: Observable<any>;
  amount$!: Observable<string>;
  receiptForm: FormGroup;
  selectedReceiptName = "";
  receiptValidationErrors: string[] = [];
  receiptUploadSuccess = "";
  receiptUploadError = "";
  showReceiptUploadForm = false;
  isReceiptUploading = false;
  isViewReady = false;

  membershipStatus: string | null = null;
  validityPeriod: { from: string; to: string } | null = null;
  isMembershipValid = false;

  private isPayPalRendered = false;
  private paypalLoadPromise?: Promise<void>;
  private paypalLoadErrorShown = false;
  private orderSubmissionInProgress = false;
  private captureSubmissionInProgress = false;

  isPaymentEnabled = false;
  paypalConfigMissing = false;
  configLoading = true;

  constructor(
    private fb: FormBuilder,
    private dashboardServices: Dashboard,
    private paymentService: PaymentService,
    private toastr: ToastrService,
    private router: Router,
    private loaderService: GlobalLoaderService
  ) {
    this.receiptForm = this.fb.group({
      receiptFile: [null, [Validators.required, this.receiptFileValidator.bind(this)]],
    });

    this.bankDetail$ = this.dashboardServices.getPaymentData().pipe(
      map((response: any) => {
        const bankDetail = response?.data?.bankdetails;
        return bankDetail
          ? {
            ...bankDetail,
            image: storageUrl(bankDetail.image),
          }
          : null;
      }),
      catchError((error) => {
        console.error("Failed to load bank details:", error);
        this.toastr.error("Failed to load bank details.", "Error");
        return of(null);
      })
    );

    this.amount$ = this.paymentService.plansDataShow().pipe(
      map((response: any) => {
        if (!(response?.success && response?.data)) {
          return this.defaultAmount;
        }

        const data = response?.data;
        const userRole = CryptoUtils.getUserRole();

        switch (userRole) {
          case "practitioner":
            return this.normalizeAmount(data.practitioners_fee);
          case "assistant":
            return this.normalizeAmount(data.assistants_fee);
          case "manufacturer":
            return this.normalizeAmount(data.manufacturers_fee);
          default:
            return this.defaultAmount;
        }
      }),
      tap((amount) => {
        this.amount = amount;
      }),
      startWith(this.amount),
      catchError((error) => {
        console.error("Error fetching plan data:", error);
        this.toastr.error("Failed to load membership fees.", "Error");
        return of(this.defaultAmount);
      }),
      shareReplay(1)
    );
  }

  private receiptFileValidator(control: AbstractControl): ValidationErrors | null {
    const file = control.value as File | null;

    if (!file) {
      return { required: true };
    }

    if (!(file instanceof File)) {
      return { invalidFile: true };
    }

    if (file.size > this.maxReceiptSize) {
      return { maxSizeExceeded: true };
    }

    if (!this.allowedReceiptTypes.includes(file.type)) {
      return { invalidType: true };
    }

    return null;
  }

  ngOnInit(): void {
    const userId = CryptoUtils.getUserId();

    if (!userId) {
      this.toastr.error("User not logged in", "Error");
      return;
    }

    this.paymentService.checkPaymentConfig().pipe(
      catchError((error) => {
        const payload = error?.error;
        return of(payload || { success: false, status: 'missing_config', payment_enabled: false });
      })
    ).subscribe((response: any) => {
      this.isPaymentEnabled = response?.data?.payment_enabled ?? false;
      this.paypalConfigMissing = !response?.success && response?.status === 'missing_config';
      this.configLoading = false;
    });

    this.dashboardServices.getMembershipData(userId).subscribe({
      next: (response: any) => {
        if (!response?.success) {
          return;
        }

        const data = response?.data;
        this.membershipStatus = data?.membership_status ?? null;
        this.validityPeriod = data?.validity_period ?? null;

        const today = new Date().toISOString().split("T")[0];
        const from = data?.validity_period?.from;
        const to = data?.validity_period?.to;
        this.isMembershipValid =
          data?.membership_status === "Active" &&
          typeof from === "string" &&
          typeof to === "string" &&
          from <= today &&
          to >= today;

        if (!this.isMembershipValid && this.isPaymentEnabled) {
          this.toastr.warning(
            "Your membership is not active or has expired.",
            "Membership Inactive"
          );
        }
      },
      error: (error) => {
        console.error("Error fetching membership data:", error);
        this.toastr.error("Failed to fetch membership info.", "Error");
      },
    });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
  }

  ngAfterViewChecked(): void {
    if (!this.isPayPalRendered && this.paypalContainer && !this.paypalLoadPromise && !this.configLoading) {
      if (!this.isPaymentEnabled || this.paypalConfigMissing) {
        return; // PayPal is either disabled or missing configuration
      }

      this.loaderService.show({
        message: "Loading PayPal...",
        subMessage: "Preparing secure payment options.",
      });

      this.loadPayPalScript()
        .then(() => this.renderPayPalButton())
        .catch((error) => {
          if (!this.paypalLoadErrorShown) {
            this.paypalLoadErrorShown = true;
            console.error("PayPal SDK failed to load:", error);
            this.toastr.error(
              "Unable to load PayPal. Please try again later.",
              "Load Error"
            );
          }
        })
        .finally(() => {
          this.loaderService.hide();
        });
    }
  }

  toggleReceiptUploadForm(): void {
    this.showReceiptUploadForm = !this.showReceiptUploadForm;
    if (!this.showReceiptUploadForm) {
      this.resetReceiptState();
    }
  }

  onReceiptFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.clearReceiptMessages();

    if (!file) {
      this.receiptForm.patchValue({ receiptFile: null });
      return;
    }

    this.selectedReceiptName = file.name;
    this.receiptForm.patchValue({ receiptFile: file });
    this.receiptForm.get("receiptFile")?.markAsTouched();
    this.receiptForm.get("receiptFile")?.updateValueAndValidity();
  }

  submitReceipt(): void {
    this.clearReceiptMessages();

    if (this.receiptForm.invalid) {
      this.receiptForm.markAllAsTouched();
      this.receiptValidationErrors = this.getReceiptControlErrors();
      this.toastr.error("Please upload a valid receipt file.", "Validation Error");
      return;
    }

    const userId = CryptoUtils.getUserId();
    const receiptFile = this.receiptForm.get("receiptFile")?.value as File | null;

    if (!userId || !receiptFile) {
      this.toastr.error("Unable to submit the receipt right now.", "Error");
      return;
    }

    const formData = new FormData();
    formData.append("receipt_file", receiptFile);
    formData.append("amount", this.amount);
    formData.append("user_id", String(userId));
    formData.append("payment_mode", "offline");

    if (this.referenceId) {
      formData.append("reference_id", this.referenceId);
    }

    this.isReceiptUploading = true;

    this.paymentService.uploadPaymentReceipt(formData, String(userId)).subscribe({
      next: (response: any) => {
        this.isReceiptUploading = false;

        if (response?.success || response?.status === "success") {
          this.receiptUploadSuccess =
            response?.message || "Receipt uploaded successfully.";
          this.toastr.success(this.receiptUploadSuccess, "Success");
          this.resetReceiptState();
          return;
        }

        this.receiptUploadError = response?.message || "Receipt upload failed.";
        this.toastr.error(this.receiptUploadError, "Error");
      },
      error: (error) => {
        this.isReceiptUploading = false;
        const apiErrors = this.extractApiErrors(error);

        if (apiErrors.length) {
          this.receiptValidationErrors = apiErrors;
          apiErrors.forEach((message) => this.toastr.error(message, "Error"));
          return;
        }

        this.receiptUploadError =
          error?.error?.message || "Failed to upload receipt.";
        this.toastr.error(this.receiptUploadError, "Error");
      },
    });
  }

  private renderPayPalButton(): void {
    if (this.isPayPalRendered) return;

    paypal
      .Buttons({
        style: {
          layout: "vertical",
          color: "gold",
          shape: "rect",
          label: "paypal",
        },

        createOrder: async (_data: any, actions: any) => {
          if (this.orderSubmissionInProgress) {
            throw new Error("Payment order already in progress.");
          }

          this.orderSubmissionInProgress = true;
          this.loaderService.show({
            message: "Creating order...",
            subMessage: "Please wait while we prepare your payment.",
          });

          try {
            const orderId = await actions.order.create({
              purchase_units: [
                {
                  amount: {
                    value: this.amount,
                  },
                  custom_id: this.referenceId || undefined,
                },
              ],
            });

            const userId = CryptoUtils.getUserId();
            if (!userId) {
              throw new Error("User not logged in.");
            }

            await new Promise<void>((resolve, reject) => {
              this.paymentService
                .sendOrderData(
                  {
                    order_id: orderId,
                    amount: this.amount,
                    reference_id: this.referenceId || "",
                  },
                  String(userId)
                )
                .subscribe({
                  next: () => resolve(),
                  error: (err: any) => reject(err),
                });
            });

            this.toastr.success("Order created successfully!", "Order Success");
            return orderId;
          } catch (error) {
            this.toastr.error("Failed to create payment order.", "Order Error");
            throw error;
          } finally {
            this.loaderService.hide();
            this.orderSubmissionInProgress = false;
          }
        },

        onApprove: async (_data: any, actions: any) => {
          if (this.captureSubmissionInProgress) {
            return;
          }

          this.captureSubmissionInProgress = true;
          this.loaderService.show({
            message: "Completing payment...",
            subMessage: "Please wait while we confirm your transaction.",
          });

          try {
            const details = await actions.order.capture();
            const payerName = details?.payer?.name?.given_name || "user";

            await new Promise<void>((resolve, reject) => {
              this.paymentService.sendPaymentData(details).subscribe({
                next: () => resolve(),
                error: (err: any) => reject(err),
              });
            });

            this.toastr.success(`Payment completed by ${payerName}`, "Payment Success");
            this.toastr.success("Payment data sent to backend!", "Backend Success");
            sessionStorage.setItem("last_payment_id", String(details?.id || ""));
            await this.router.navigate(["/thank-you"], {
              queryParams: { paymentId: details?.id },
              state: { paymentId: details?.id },
            });
          } catch (error) {
            console.error("Error during payment approval:", error);
            this.toastr.error(
              "Something went wrong after payment approval.",
              "Approval Error"
            );
          } finally {
            this.loaderService.hide();
            this.captureSubmissionInProgress = false;
          }
        },

        onCancel: (data: any) => {
          console.warn("Payment cancelled by user:", data);
          this.toastr.info(
            "You cancelled the payment. No money was taken.",
            "Payment Cancelled"
          );
        },

        onError: (error: any) => {
          console.error("PayPal error occurred:", error);
          this.toastr.error(
            "A PayPal error occurred. Please try again.",
            "PayPal Error"
          );
        },
      })
      .render(this.paypalContainer.nativeElement);

    this.isPayPalRendered = true;
  }

  private loadPayPalScript(): Promise<void> {
    if (this.paypalLoadPromise) {
      return this.paypalLoadPromise;
    }

    this.paypalLoadPromise = new Promise((resolve, reject) => {
      if (typeof paypal !== "undefined") {
        resolve();
        return;
      }

      const existing = document.getElementById("paypal-sdk");
      if (existing) {
        const existingScript = existing as HTMLScriptElement;

        if ((window as any).paypal) {
          resolve();
          return;
        }

        existingScript.addEventListener("load", () => resolve(), { once: true });
        existingScript.addEventListener("error", (err) => reject(err), {
          once: true,
        });
        return;
      }

      const existingBySrc = document.querySelector(
        'script[src*="paypal.com/sdk/js"]'
      ) as HTMLScriptElement | null;

      if (existingBySrc) {
        if ((window as any).paypal) {
          resolve();
          return;
        }

        existingBySrc.addEventListener("load", () => resolve(), { once: true });
        existingBySrc.addEventListener("error", (err) => reject(err), {
          once: true,
        });
        return;
      }

      const script = document.createElement("script");
      script.id = "paypal-sdk";
      script.async = true;
      script.defer = true;
      script.src = `https://www.paypal.com/sdk/js?client-id=${this.clientId}&currency=USD`;
      script.onload = () => resolve();
      script.onerror = (err) => reject(err);
      document.body.appendChild(script);
    });

    this.paypalLoadPromise.finally(() => {
      if (!this.isPayPalRendered) {
        this.paypalLoadPromise = undefined;
      }
    });

    return this.paypalLoadPromise;
  }

  private getReceiptControlErrors(): string[] {
    const errors = this.receiptForm.get("receiptFile")?.errors || {};
    const messages: string[] = [];

    if (errors["required"]) {
      messages.push("Please choose a receipt file.");
    }
    if (errors["invalidFile"]) {
      messages.push("Selected file is not valid.");
    }
    if (errors["invalidType"]) {
      messages.push("Only image, PDF, DOC, or DOCX files are allowed.");
    }
    if (errors["maxSizeExceeded"]) {
      messages.push("Receipt file must be 5 MB or smaller.");
    }

    return messages;
  }

  private extractApiErrors(error: any): string[] {
    const payload = error?.error;
    const errors = payload?.errors || payload?.validation_errors || null;

    if (!errors) {
      return [];
    }

    if (Array.isArray(errors)) {
      return errors.filter(Boolean);
    }

    return Object.values(errors).reduce<string[]>((acc, value: any) => {
      if (Array.isArray(value)) {
        return acc.concat(value.filter(Boolean));
      }

      if (value) {
        acc.push(String(value));
      }

      return acc;
    }, []);
  }

  private clearReceiptMessages(): void {
    this.receiptValidationErrors = [];
    this.receiptUploadError = "";
    this.receiptUploadSuccess = "";
  }

  private resetReceiptState(): void {
    this.receiptForm.reset();
    this.selectedReceiptName = "";
    this.clearReceiptMessages();

    if (this.receiptFileInput) {
      this.receiptFileInput.nativeElement.value = "";
    }
  }

  private normalizeAmount(value: unknown): string {
    const amount = typeof value === "string" || typeof value === "number" ? String(value) : "";
    return /^[0-9]+(\.[0-9]{1,2})?$/.test(amount) ? amount : this.defaultAmount;
  }
}
