import { Module } from '@nestjs/common';
import { EulerpoolMcpClient } from './eulerpool-mcp.client';

@Module({
  providers: [EulerpoolMcpClient],
  exports: [EulerpoolMcpClient],
})
export class ToolsModule {}
