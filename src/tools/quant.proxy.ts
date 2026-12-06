import { Injectable, OnModuleDestroy } from '@nestjs/common';
import {
  type ChildProcessWithoutNullStreams,
  spawn,
} from 'node:child_process';
import { resolve } from 'node:path';
import { type Interface, createInterface } from 'node:readline';
import { Observable, defer } from 'rxjs';

export type QuantScript = 'finbert' | 'time-series' | 'gradient-boosting';

interface WorkerHandle {
  proc: ChildProcessWithoutNullStreams;
  rl: Interface;
  queue: Promise<unknown>;
}

@Injectable()
export class QuantProxy implements OnModuleDestroy {
  private readonly workers = new Map<QuantScript, WorkerHandle>();

  call<Res>(script: QuantScript, payload: unknown = {}): Observable<Res> {
    return defer(() => {
      const worker = this.getWorker(script);
      const next = worker.queue.then(
        () =>
          new Promise<Res>((res, rej) => {
            worker.rl.once('line', (line) => {
              try {
                res(JSON.parse(line) as Res);
              } catch (err) {
                rej(err);
              }
            });
            worker.proc.stdin.write(JSON.stringify(payload) + '\n');
          }),
      );
      worker.queue = next.catch(() => undefined);
      return next;
    });
  }

  onModuleDestroy() {
    for (const { rl, proc } of this.workers.values()) {
      rl.close();
      proc.kill();
    }
    this.workers.clear();
  }

  private getWorker(script: QuantScript): WorkerHandle {
    let worker = this.workers.get(script);
    if (!worker) {
      const proc = spawn('uv', ['run', script], {
        cwd: resolve(process.cwd(), 'quant'),
      });
      const rl = createInterface({ input: proc.stdout });
      worker = { proc, rl, queue: Promise.resolve() };
      proc.once('exit', () => this.workers.delete(script));
      this.workers.set(script, worker);
    }
    return worker;
  }
}
