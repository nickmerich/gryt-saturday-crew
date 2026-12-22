import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { pastRunsPage } from './past-runs';

export const getPastRuns = createServerFn({ method: 'GET' })
  .inputValidator((data: unknown) => z.object({ before: z.number().int().min(1).max(5000).optional() }).parse(data))
  .handler(({ data }) => pastRunsPage(new Date(), data.before));