import { Module } from '@nestjs/common';
import { QuantProxy } from './quant.proxy';

@Module({
  providers: [QuantProxy],
  exports: [QuantProxy],
})
export class ToolsModule {}
