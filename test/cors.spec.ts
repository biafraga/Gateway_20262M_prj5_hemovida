import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { lerOrigensPermitidas, opcoesCors } from '../src/config/cors';

describe('CORS do gateway', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication({ bodyParser: false });
    // Mesma configuração usada no main.ts, com a origem padrão de desenvolvimento.
    app.enableCors(opcoesCors(lerOrigensPermitidas('http://localhost:3000')));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responde o preflight (OPTIONS) da origem permitida', async () => {
    const resposta = await request(app.getHttpServer())
      .options('/doadores')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'authorization,content-type');

    expect(resposta.status).toBe(204);
    expect(resposta.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
    expect(resposta.headers['access-control-allow-headers']).toMatch(
      /Authorization/i,
    );
    expect(resposta.headers['access-control-max-age']).toBe('600');
  });

  it('não dá permissão para uma origem que não está na lista', async () => {
    const resposta = await request(app.getHttpServer())
      .options('/doadores')
      .set('Origin', 'http://site-estranho.com')
      .set('Access-Control-Request-Method', 'POST');

    expect(resposta.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('lê várias origens separadas por vírgula e ignora vazios', () => {
    expect(
      lerOrigensPermitidas(' http://localhost:3000 , http://localhost:3001 ,, '),
    ).toEqual(['http://localhost:3000', 'http://localhost:3001']);
    expect(lerOrigensPermitidas('')).toEqual([]);
  });
});