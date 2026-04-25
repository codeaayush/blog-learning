import { Controller, Get, Optional } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  type HealthIndicatorFunction,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { useDatabase } from '../../load-env';

@ApiTags('health')
@SkipThrottle()
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    @Optional() private readonly db?: TypeOrmHealthIndicator,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Liveness / DB connectivity' })
  check() {
    const checks: HealthIndicatorFunction[] = [
      async () => ({ app: { status: 'up' } }),
    ];
    if (useDatabase() && this.db) {
      checks.push(() => this.db!.pingCheck('database', { timeout: 3000 }));
    }

    return this.health.check(checks);
  }
}
