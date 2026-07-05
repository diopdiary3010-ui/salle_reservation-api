import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

/**
 * Test End-to-End du parcours principal :
 * inscription -> connexion -> creation de salle (admin) -> reservation.
 * Necessite une base PostgreSQL et Redis accessibles (voir docker-compose).
 */
describe('Reservation flow (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let roomId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createApplication();
    app.setGlobalPrefix('api', { exclude: ['health', 'metrics'] });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const email = `admin_${Date.now()}@test.com`;

  it('/api/auth/register (POST) inscrit un admin', () => {
    return request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        fullName: 'Admin Test',
        email,
        password: 'Password123',
        role: 'admin',
      })
      .expect(201)
      .then((res) => {
        adminToken = res.body.data.accessToken;
        expect(adminToken).toBeDefined();
      });
  });

  it('/api/rooms (POST) cree une salle en tant qu admin', () => {
    return request(app.getHttpServer())
      .post('/api/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Salle E2E', capacity: 15, hourlyPrice: 10000 })
      .expect(201)
      .then((res) => {
        roomId = res.body.data.id;
        expect(roomId).toBeDefined();
      });
  });

  it('/api/rooms (GET) liste les salles sans authentification', () => {
    return request(app.getHttpServer()).get('/api/rooms').expect(200);
  });

  it('/api/reservations (POST) cree une reservation', () => {
    const start = new Date(Date.now() + 86400_000).toISOString();
    const end = new Date(Date.now() + 90000_000).toISOString();
    return request(app.getHttpServer())
      .post('/api/reservations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ roomId, startTime: start, endTime: end })
      .expect(201);
  });

  it('/api/users (GET) refuse l acces sans token (401)', () => {
    return request(app.getHttpServer()).get('/api/users').expect(401);
  });
});
