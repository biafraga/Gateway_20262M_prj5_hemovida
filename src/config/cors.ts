import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

// Transforma o texto da variável CORS_ORIGINS ("a,b,c") em uma lista de origens.
// Tira espaços e ignora pedaços vazios.
export function lerOrigensPermitidas(texto: string): string[] {
  return texto
    .split(',')
    .map((origem) => origem.trim())
    .filter((origem) => origem.length > 0);
}

// Opções do CORS do gateway. Só as origens da lista recebem permissão.
// Nunca usamos "*" nem "origin: true", para não liberar qualquer site.
export function opcoesCors(origens: string[]): CorsOptions {
  return {
    origin: origens,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false, // o token vai no cabeçalho Authorization, não em cookie
    maxAge: 600, // o navegador guarda a resposta do preflight por 10 minutos
  };
}