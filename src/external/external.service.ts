import {
  BadGatewayException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';

/**
 * Integration de l API externe ExchangeRate-API.
 * Permet de convertir le prix d une salle (XOF) vers une autre devise.
 * Resultats mis en cache (Redis) pour limiter les appels reseau.
 */
@Injectable()
export class ExternalService {
  private readonly logger = new Logger(ExternalService.name);
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    this.apiKey = this.configService.get<string>('EXCHANGE_RATE_API_KEY') ?? '';
    this.baseUrl =
      this.configService.get<string>('EXCHANGE_RATE_BASE_URL') ??
      'https://v6.exchangerate-api.com/v6';
  }

  async getRate(from: string, to: string): Promise<number> {
    const cacheKey = `rate:${from}:${to}`;
    const cached = await this.cacheManager.get<number>(cacheKey);
    if (cached !== undefined && cached !== null) {
      this.logger.debug(`Cache hit ${cacheKey}`);
      return cached;
    }

    const url = `${this.baseUrl}/${this.apiKey}/pair/${from}/${to}`;
    try {
      const { data } = await firstValueFrom(this.httpService.get(url));
      if (data.result !== 'success') {
        throw new BadGatewayException('API de change indisponible');
      }
      const rate = data.conversion_rate;
      await this.cacheManager.set(cacheKey, rate, 3600 * 1000);
      return rate;
    } catch (error) {
      this.logger.error(`Echec appel ExchangeRate: ${error.message}`);
      throw new BadGatewayException(
        "Impossible de recuperer le taux de change",
      );
    }
  }

  async convert(
    amount: number,
    from: string,
    to: string,
  ): Promise<{ amount: number; from: string; to: string; rate: number; result: number }> {
    const rate = await this.getRate(from.toUpperCase(), to.toUpperCase());
    return {
      amount,
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      rate,
      result: Math.round(amount * rate * 100) / 100,
    };
  }
}
