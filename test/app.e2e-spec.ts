import 'dotenv/config';
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Locus API (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let normalToken: string;

  async function getToken(username: string, password: string) {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username, password });
    return res.body.accessToken;
  }

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      whitelist: true,
    }));
    await app.init();

    adminToken = await getToken('admin', 'admin123');
    normalToken = await getToken('normal', 'normal123');
  }, 30000);

  afterAll(() => app.close());

  describe('auth', () => {
    it('login returns token', () =>
      request(app.getHttpServer())
        .post('/auth/login')
        .send({ username: 'admin', password: 'admin123' })
        .expect(201)
        .expect(res => expect(res.body.accessToken).toBeDefined()));

    it('rejects bad password', () =>
      request(app.getHttpServer())
        .post('/auth/login')
        .send({ username: 'admin', password: 'nope' })
        .expect(401));
  });

  describe('GET /locus', () => {
    it('requires auth', () =>
      request(app.getHttpServer()).get('/locus').expect(401));

    it('returns paginated data', async () => {
      const res = await request(app.getHttpServer())
        .get('/locus?limit=2')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.limit).toBe(2);

      // check camelCase response keys
      const item = res.body.data[0];
      expect(item).toHaveProperty('assemblyId');
      expect(item).toHaveProperty('locusName');
      expect(item).toHaveProperty('locusStart');
      expect(item).toHaveProperty('memberCount');
    }, 15000);

    it('sideloads locusMembers for admin', async () => {
      const res = await request(app.getHttpServer())
        .get('/locus?limit=1&sideload=locusMembers')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data[0].locusMembers).toBeDefined();
      expect(Array.isArray(res.body.data[0].locusMembers)).toBe(true);
    }, 15000);

    it('blocks sideloading for normal user', () =>
      request(app.getHttpServer())
        .get('/locus?limit=1&sideload=locusMembers')
        .set('Authorization', `Bearer ${normalToken}`)
        .expect(403),
    15000);

    it('normal user gets no locusMembers', async () => {
      const res = await request(app.getHttpServer())
        .get('/locus?limit=1')
        .set('Authorization', `Bearer ${normalToken}`)
        .expect(200);

      expect(res.body.data[0]).not.toHaveProperty('locusMembers');
    }, 15000);

    it('sorting works', async () => {
      const res = await request(app.getHttpServer())
        .get('/locus?limit=2&sortBy=memberCount&sortOrder=DESC')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data[0].memberCount).toBeGreaterThanOrEqual(res.body.data[1].memberCount);
    }, 15000);

    it('filters by assemblyId', async () => {
      const res = await request(app.getHttpServer())
        .get('/locus?limit=5&assemblyId=GRCh38')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      res.body.data.forEach((item: any) => expect(item.assemblyId).toBe('GRCh38'));
    }, 15000);

    it('pagination returns different pages', async () => {
      const p1 = await request(app.getHttpServer())
        .get('/locus?limit=1&page=1')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      const p2 = await request(app.getHttpServer())
        .get('/locus?limit=1&page=2')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(p1.body.data[0].id).not.toBe(p2.body.data[0].id);
    }, 15000);
  });
});
