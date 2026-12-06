// zod schemas that more than one route uses (D-30, D-121).
import { isUlid } from 'durable-events';
import { z } from 'zod';

export const emailSchema = z.email();

// This schema accepts only the ULID form of durable-events: 26 capital Crockford base32 characters.
export const ulidSchema = z.string().refine(isUlid, { message: 'Expected a ULID.' });
