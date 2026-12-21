import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap } from 'rxjs';
import {
  RSA_ENCRYPTION_HEADER,
  RSA_ENCRYPTION_SCHEME,
  RsaCryptoService,
} from '../services/rsa-crypto.service';

const SENSITIVE_PATHS = [
  '/auth/login',
  '/alunos',
  '/professores',
  '/usuarios',
];

export const rsaEncryptionInterceptor: HttpInterceptorFn = (req, next) => {
  const isMutation = req.method === 'POST' || req.method === 'PUT';
  const hasJsonBody = req.body !== null && req.body !== undefined && !(req.body instanceof FormData);
  const alreadyEncrypted = req.headers.has(RSA_ENCRYPTION_HEADER);
  const isSensitiveEndpoint = SENSITIVE_PATHS.some((path) => req.url.includes(path));

  if (!isMutation || !hasJsonBody || alreadyEncrypted || !isSensitiveEndpoint) {
    return next(req);
  }

  const rsaCrypto = inject(RsaCryptoService);

  return from(rsaCrypto.encryptJsonPayload(req.body)).pipe(
    switchMap((encryptedEnvelope) => {
      const encryptedRequest = req.clone({
        body: encryptedEnvelope,
        setHeaders: {
          [RSA_ENCRYPTION_HEADER]: RSA_ENCRYPTION_SCHEME,
        },
      });
      return next(encryptedRequest);
    }),
    catchError(() => next(req)),
  );
};
