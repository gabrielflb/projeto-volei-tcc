import { Injectable } from '@angular/core';

const TOKEN_KEY = 'pv_access_token';
const EXPIRES_AT_KEY = 'pv_token_expires_at';

@Injectable({
  providedIn: 'root',
})
export class TokenStorageService {
  saveToken(token: string, expiresInSeconds: number, rememberMe: boolean): void {
    this.clear();

    const expiresAt = Date.now() + expiresInSeconds * 1000;
    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem(TOKEN_KEY, token);
    storage.setItem(EXPIRES_AT_KEY, String(expiresAt));
  }

  getToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      return null;
    }

    if (this.isExpired()) {
      this.clear();
      return null;
    }

    return token;
  }

  isExpired(): boolean {
    const raw = localStorage.getItem(EXPIRES_AT_KEY) ?? sessionStorage.getItem(EXPIRES_AT_KEY);
    if (!raw) {
      return true;
    }
    return Date.now() >= Number(raw);
  }

  hasValidToken(): boolean {
    return this.getToken() !== null;
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRES_AT_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EXPIRES_AT_KEY);
  }
}
