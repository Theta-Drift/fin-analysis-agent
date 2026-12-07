import { Module } from '@nestjs/common';
import { RatingModule } from '../shell/rating.module';
import { AgentController } from './agent.controller';

@Module({
  imports: [RatingModule],
  controllers: [AgentController],
})
export class ControllersModule {}
