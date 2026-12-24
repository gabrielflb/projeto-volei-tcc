function resolveApiBaseUrl(): string {
  const customWindowUrl = (globalThis as { __VPV_API_URL__?: string }).__VPV_API_URL__;
  if (customWindowUrl && customWindowUrl.trim().length > 0) {
    return customWindowUrl.replace(/\/+$/, '');
  }
  try {
    const saved = localStorage.getItem('vpv_api_url');
    if (saved && saved.trim().length > 0) {
      return saved.replace(/\/+$/, '');
    }
  } catch {
    // ignore storage restrictions
  }
  return '/api';
}

export const API_CONFIG = {
  get baseUrl(): string {
    return resolveApiBaseUrl();
  },
  endpoints: {
    login: '/auth/login',
    cryptoPublicKey: '/crypto/public-key',
    professorMe: '/professores/me',
    alunos: '/alunos',
    professores: '/professores',
    frequencias: '/frequencias',
    preCadastros: '/pre-cadastros',
    campeonatos: '/campeonatos',
    noticias: '/noticias',
    materiais: '/materiais',
    relatorios: '/relatorios',
  },
} as const;
