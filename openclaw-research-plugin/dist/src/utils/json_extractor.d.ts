import { z } from 'zod';
export declare function extractJson(content: string): any;
export declare function validateWithSchema<T>(data: any, schema: z.ZodType<T>, context?: string): T;
