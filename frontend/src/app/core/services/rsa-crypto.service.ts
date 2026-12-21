import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

export const RSA_ENCRYPTION_HEADER = 'X-Payload-Encrypted';
export const RSA_ENCRYPTION_SCHEME = 'RSA-OAEP-AES-GCM';

export interface PublicKeyResponse {
  algorithm: string;
  keyFormat: string;
  publicKeyBase64: string;
  publicKeyPem: string;
}

export interface EncryptedPayload {
  encryptedKey: string;
  iv: string;
  ciphertext: string;
}

@Injectable({
  providedIn: 'root',
})
export class RsaCryptoService {
  private readonly rawHttp = new HttpClient(inject(HttpBackend));
  private publicKeyPromise: Promise<CryptoKey> | null = null;

  async encryptJsonPayload(payload: unknown): Promise<EncryptedPayload> {
    if (!globalThis.crypto?.subtle) {
      throw new Error(
        'Web Crypto API indisponível. Acesse a aplicação via HTTPS (SSL) ou localhost.',
      );
    }

    const rsaPublicKey = await this.getServerPublicKey();

    const aesKey = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt'],
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plaintextBytes = new TextEncoder().encode(JSON.stringify(payload));

    const ciphertextBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, tagLength: 128 },
      aesKey,
      plaintextBytes,
    );

    const rawAesKeyBuffer = await crypto.subtle.exportKey('raw', aesKey);
    const encryptedKeyBuffer = await crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      rsaPublicKey,
      rawAesKeyBuffer,
    );

    return {
      encryptedKey: this.arrayBufferToBase64(encryptedKeyBuffer),
      iv: this.arrayBufferToBase64(iv.buffer),
      ciphertext: this.arrayBufferToBase64(ciphertextBuffer),
    };
  }

  clearCache(): void {
    this.publicKeyPromise = null;
  }

  private getServerPublicKey(): Promise<CryptoKey> {
    if (!this.publicKeyPromise) {
      this.publicKeyPromise = this.fetchAndImportPublicKey().catch((err) => {
        this.publicKeyPromise = null;
        throw err;
      });
    }
    return this.publicKeyPromise;
  }

  private async fetchAndImportPublicKey(): Promise<CryptoKey> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.cryptoPublicKey}`;
    const response = await firstValueFrom(this.rawHttp.get<PublicKeyResponse>(url));
    const spkiBytes = this.base64ToUint8Array(response.publicKeyBase64);

    return crypto.subtle.importKey(
      'spki',
      spkiBytes,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt'],
    );
  }

  private base64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
    const binary = atob(base64);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
