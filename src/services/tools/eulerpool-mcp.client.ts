import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Observable, catchError, forkJoin, from, map, of } from 'rxjs';
import type { z } from 'zod';
import {
  type Quote,
  type Ratio,
  quotesBySymbolSchema,
  ratioSchema,
} from '@/interfaces';
import { ENV, type Env } from '../../config/configuration';

@Injectable()
export class EulerpoolMcpClient implements OnModuleDestroy {
  private readonly log = new Logger(EulerpoolMcpClient.name);
  private clientPromise: Promise<Client> | null = null;
  private transport: StreamableHTTPClientTransport | null = null;

  constructor(@Inject(ENV) private readonly env: Env) {}

  getQuotes(symbols: string[]): Observable<Map<string, Quote>> {
    return this.callTool('get_quotes', { symbols }, quotesBySymbolSchema).pipe(
      map((quotes) => new Map(Object.entries(quotes ?? {}))),
      catchError((error: unknown) => {
        this.log.warn(`Quotes for ${symbols.join(',')} failed: ${String(error)}`);
        return of(new Map<string, Quote>());
      }),
    );
  }

  getRatios(symbol: string): Observable<Ratio | undefined> {
    return this.callTool('get_ratios', { symbol }, ratioSchema).pipe(
      catchError((error: unknown) => {
        this.log.warn(`Ratios for ${symbol} failed: ${String(error)}`);
        return of(undefined);
      }),
    );
  }

  getRatiosBySymbol(symbols: string[]): Observable<Map<string, Ratio>> {
    return forkJoin(symbols.map((symbol) => this.getRatios(symbol))).pipe(
      map((fetched) => {
        const ratios = new Map<string, Ratio>();
        for (const ratio of fetched) {
          if (ratio !== undefined) {
            ratios.set(ratio.symbol, ratio);
          }
        }
        return ratios;
      }),
    );
  }

  callTool<S extends z.ZodType>(
    name: string,
    args: Record<string, unknown>,
    schema: S,
  ): Observable<z.infer<S> | undefined> {
    return from(this.invoke(name, args)).pipe(
      map((text) => {
        if (!text) return undefined;
        const parsed = schema.safeParse(JSON.parse(text));
        return parsed.success ? parsed.data : undefined;
      }),
    );
  }

  async onModuleDestroy(): Promise<void> {
    await this.transport?.close();
  }

  private async invoke(
    name: string,
    args: Record<string, unknown>,
  ): Promise<string | undefined> {
    const client = await this.getClient();
    const result = await client.callTool({ name, arguments: args });
    const content = Array.isArray(result.content) ? result.content : [];
    const textBlock = content.find(
      (item): item is { type: 'text'; text: string } =>
        typeof item === 'object' &&
        item !== null &&
        'type' in item &&
        item.type === 'text' &&
        'text' in item &&
        typeof item.text === 'string',
    );
    return textBlock?.text;
  }

  private getClient(): Promise<Client> {
    if (!this.clientPromise) {
      this.clientPromise = this.connect().catch((error: unknown) => {
        this.clientPromise = null;
        this.log.warn(`MCP connection failed: ${String(error)}`);
        throw error;
      });
    }
    return this.clientPromise;
  }

  private async connect(): Promise<Client> {
    const client = new Client({
      name: 'fin-analysis-agent',
      version: '0.0.0',
    });
    this.transport = new StreamableHTTPClientTransport(
      new URL(this.env.EULERPOOL_MCP_URL),
    );
    await client.connect(this.transport);
    return client;
  }
}
