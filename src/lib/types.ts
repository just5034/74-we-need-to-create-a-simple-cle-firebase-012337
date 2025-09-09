import type {z} from 'zod';
import type {reportSchema} from '@/lib/schemas';

export type ReportData = z.infer<typeof reportSchema>;
