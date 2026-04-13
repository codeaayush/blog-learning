import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';

@Processor('email')
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  process(job: Job<{ email?: string; template?: string }>): Promise<void> {
    this.logger.log(`Job ${job.name} ${job.id} — ${JSON.stringify(job.data)}`);
    return Promise.resolve();
  }
}
