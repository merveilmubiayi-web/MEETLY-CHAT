import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth(): { status: string; service: string; version: string } {
    return {
      status: 'ok',
      service: 'meetly-api',
      version: '2.0.0',
    };
  }

  @Get('ready')
  getReadiness(): never {
    throw new ServiceUnavailableException({
      status: 'not_ready',
      checks: {
        api: 'ok',
        database: 'not_configured',
      },
    });
  }
}
