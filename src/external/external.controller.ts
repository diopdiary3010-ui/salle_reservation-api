import { Controller, Get, ParseFloatPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ExternalService } from './external.service';

@ApiTags('API externe - Conversion devises')
@ApiBearerAuth()
@Controller('exchange')
export class ExternalController {
  constructor(private readonly externalService: ExternalService) {}

  @Get('convert')
  @ApiOperation({
    summary: 'Convertir un montant (ex: prix d une salle) vers une autre devise',
  })
  @ApiQuery({ name: 'amount', example: 15000 })
  @ApiQuery({ name: 'from', example: 'XOF' })
  @ApiQuery({ name: 'to', example: 'EUR' })
  convert(
    @Query('amount', ParseFloatPipe) amount: number,
    @Query('from') from = 'XOF',
    @Query('to') to = 'EUR',
  ) {
    return this.externalService.convert(amount, from, to);
  }
}
