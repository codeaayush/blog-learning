import { WorkerHost } from '@nestjs/bullmq';
import type { Job } from 'bullmq';
export declare class EmailProcessor extends WorkerHost {
    private readonly logger;
    process(job: Job<{
        email?: string;
        template?: string;
    }>): Promise<void>;
}
