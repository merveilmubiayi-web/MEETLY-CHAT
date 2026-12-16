import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(() => {
    controller = new HealthController();
  });

  it('reports liveness without claiming database readiness', () => {
    expect(controller.getHealth()).toEqual({
      status: 'ok',
      service: 'meetly-api',
      version: '2.0.0',
    });
  });

  it('keeps readiness unavailable until the database is configured', () => {
    expect(() => controller.getReadiness()).toThrow(ServiceUnavailableException);
  });
});
