import { Module } from '@nestjs/common';
import { RatingModule } from '../services/shell/rating.module';
import { HealthController } from './health.controller';
import { RateController } from './rate.controller';

@Module({
  imports: [RatingModule],
  controllers: [HealthController, RateController],
})
export class ControllersModule {}
