import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import helmet from 'helmet';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Authentication API (PostgreSQL integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let server: ReturnType<INestApplication['getHttpServer']>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.use(helmet());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }));
    await app.init();
    prisma = app.get(PrismaService);
    await prisma.$connect();
    server = app.getHttpServer();
  });

  beforeEach(async () => {
    await prisma.userSession.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => { await app?.close(); });

  const account = {
    email: 'integration@meetly.test',
    password: 'Correct-Horse-Battery-42!',
    displayName: 'Integration Tester',
    deviceLabel: 'CI integration',
  };

  it('registers and stores password and refresh-token hashes only', async () => {
    const response = await request(server).post('/api/v1/auth/register').send(account).expect(201);
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.refreshToken).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({ email: account.email, displayName: account.displayName });
    expect(response.body.user.passwordHash).toBeUndefined();
    const stored = await prisma.user.findUnique({ where: { email: account.email }, include: { sessions: true } });
    expect(stored?.passwordHash).not.toBe(account.password);
    expect(stored?.sessions).toHaveLength(1);
    expect(stored?.sessions[0].refreshTokenHash).not.toBe(response.body.refreshToken);
  });

  it('normalizes email and rejects duplicate accounts', async () => {
    await request(server).post('/api/v1/auth/register').send(account).expect(201);
    await request(server).post('/api/v1/auth/register')
      .send({ ...account, email: '  INTEGRATION@MEETLY.TEST  ' }).expect(409);
  });

  it('logs in, rotates refresh tokens, and rejects reuse', async () => {
    await request(server).post('/api/v1/auth/register').send(account).expect(201);
    const login = await request(server).post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password }).expect(200);
    const rotated = await request(server).post('/api/v1/auth/refresh')
      .send({ refreshToken: login.body.refreshToken }).expect(200);
    expect(rotated.body.refreshToken).not.toBe(login.body.refreshToken);
    await request(server).post('/api/v1/auth/refresh')
      .send({ refreshToken: login.body.refreshToken }).expect(401);
  });

  it('rejects invalid credentials and revokes protected access at logout', async () => {
    await request(server).post('/api/v1/auth/register').send(account).expect(201);
    await request(server).post('/api/v1/auth/login')
      .send({ email: account.email, password: 'wrong-password' }).expect(401);
    const login = await request(server).post('/api/v1/auth/login')
      .send({ email: account.email, password: account.password }).expect(200);
    await request(server).get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`).expect(200);
    await request(server).post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${login.body.accessToken}`).expect(200);
    await request(server).get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`).expect(401);
  });

  it('rejects unknown fields through strict request validation', async () => {
    await request(server).post('/api/v1/auth/register')
      .send({ ...account, unexpected: true }).expect(400);
  });
});
