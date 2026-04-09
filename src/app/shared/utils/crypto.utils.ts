import * as CryptoJS from "crypto-js";
import { environment } from "../../../environments/environment";

/**
 * Utility class for encryption/decryption of sensitive data stored in localStorage
 * Now restricted strictly to 'userId' and 'userDetails'
 */
export class CryptoUtils {
  private static readonly SECRET_KEY = environment.ENCRYPTION_KEY || "fallback_secret_key_123!";
  private static readonly USER_ID_KEY = "userId";
  private static readonly USER_DETAILS_KEY = "userDetails";
  private static readonly AUTH_TOKEN_KEY = "authToken";

  /**
   * Check if running in browser with localStorage available
   */
  private static isBrowser(): boolean {
    return typeof window !== "undefined" && !!window.localStorage;
  }

  /**
   * Encrypt data using AES
   */
  public static encryptData(data: any): string {
    if (!data) return "";
    try {
      return CryptoJS.AES.encrypt(JSON.stringify(data), CryptoUtils.SECRET_KEY).toString();
    } catch (error) {
      console.error("Encryption failed", error);
      return "";
    }
  }

  /**
   * Decrypt data using AES
   */
  public static decryptData(encryptedData: string): any {
    if (!encryptedData) return null;
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, CryptoUtils.SECRET_KEY);
      const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
      return JSON.parse(decryptedString);
    } catch (error) {
      console.error("Decryption failed", error);
      return null;
    }
  }

  // --- SETTERS ---

  public static setUserId(userId: string | number): void {
    if (!CryptoUtils.isBrowser() || !userId) return;
    localStorage.setItem(CryptoUtils.USER_ID_KEY, CryptoUtils.encryptData(userId));
  }

  public static setUserDetails(userDetails: any): void {
    if (!CryptoUtils.isBrowser() || !userDetails) return;
    localStorage.setItem(CryptoUtils.USER_DETAILS_KEY, CryptoUtils.encryptData(userDetails));
  }

  public static setToken(token: string): void {
    if (!CryptoUtils.isBrowser() || !token) return;
    localStorage.setItem(CryptoUtils.AUTH_TOKEN_KEY, CryptoUtils.encryptData(token));
  }

  // --- GETTERS ---

  public static getUserId(): string | number | null {
    if (!CryptoUtils.isBrowser()) return null;
    const encryptedUserId = localStorage.getItem(CryptoUtils.USER_ID_KEY);
    if (!encryptedUserId) return null;
    return CryptoUtils.decryptData(encryptedUserId);
  }

  public static getUserDetails(): any | null {
    if (!CryptoUtils.isBrowser()) return null;
    const encryptedUserDetails = localStorage.getItem(CryptoUtils.USER_DETAILS_KEY);
    if (!encryptedUserDetails) return null;
    return CryptoUtils.decryptData(encryptedUserDetails);
  }

  public static getToken(): string | null {
    if (!CryptoUtils.isBrowser()) return null;
    const encryptedToken = localStorage.getItem(CryptoUtils.AUTH_TOKEN_KEY);
    if (!encryptedToken) return null;
    return CryptoUtils.decryptData(encryptedToken);
  }

  // --- INFERRED PROPERTIES ---

  public static getUserRole(): string | null {
    const userDetails = CryptoUtils.getUserDetails();
    if (!userDetails) return null;
    return userDetails?.user_type ?? userDetails?.role ?? null;
  }

  public static getUserEmail(): string | null {
    const userDetails = CryptoUtils.getUserDetails();
    if (!userDetails) return null;
    return userDetails?.email ?? null;
  }

  public static getUserName(): string | null {
    const userDetails = CryptoUtils.getUserDetails();
    if (!userDetails) return null;
    return userDetails?.name ?? userDetails?.first_name ?? null;
  }

  public static isLoggedIn(): boolean {
    const userId = CryptoUtils.getUserId();
    return !!userId;
  }

  // --- CLEAR STORAGE ---

  /**
   * Clear all app-specific encrypted data from localStorage
   */
  public static clearStorage(): void {
    if (!CryptoUtils.isBrowser()) return;
    localStorage.removeItem(CryptoUtils.USER_ID_KEY);
    localStorage.removeItem(CryptoUtils.USER_DETAILS_KEY);
    localStorage.removeItem(CryptoUtils.AUTH_TOKEN_KEY);
  }

  /**
   * Legacy wrapper for migrating old code if necessary
   */
  public static updateUserDetails(updates: any): void {
    const currentDetails = CryptoUtils.getUserDetails();
    if (!currentDetails) return;
    const updatedDetails = { ...currentDetails, ...updates };
    CryptoUtils.setUserDetails(updatedDetails);
  }
}
