import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { PrometheusController } from '@willsoto/nestjs-prometheus';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { Public } from './auth/decorators/public.decorator';

/**
 * Expose /metrics publiquement pour le scraping Prometheus.
 */
@Controller()
export class AppMetricsController extends PrometheusController {
  @Public()
  @Get('metrics')
  @ApiExcludeEndpoint()
  async index(@Res({ passthrough: true }) response: Response) {
    return super.index(response);
  }
}
