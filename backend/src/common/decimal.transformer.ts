import { ValueTransformer } from 'typeorm';

// Postgres returns numeric columns as strings; keep them as numbers in JS.
export const decimalTransformer: ValueTransformer = {
  to: (value?: number) => value,
  from: (value?: string | null) => (value == null ? value : parseFloat(value)),
};
