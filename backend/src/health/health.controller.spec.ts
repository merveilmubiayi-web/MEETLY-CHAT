import { ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  let database: Pick<PrismaService, 'checkConnection'>;

  beforeEach(() => {
    database = { checkConnection: jest.fn() };
    controller = new HealthController(database as PrismaService);
  });

  it('reports liveness without querying the database', () => {
    expect(controller.getHealth()).toEqual({
      status: 'ok',
      service: 'meetly-api',
      version: '2.0.0',
    });
    expect(database.checkConnection).not.toHaveBeenCalled();
  });

  it('reports readiness only when PostgreSQL responds', async () => {
    jest.mocked(database.checkConnection).mockResolvedValue(true);

    await expect(controller.getReadiness()).resolves.toEqual({
      status: 'ok',
      checks: {
        api: 'ok',
        database: 'ok',
      },
    });
  });

  it('returns unavailable when PostgreSQL cannot be reached', async () => {
    jest.mocked(database.checkConnection).mockResolvedValue(false);

    await expect(controller.getReadiness()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
