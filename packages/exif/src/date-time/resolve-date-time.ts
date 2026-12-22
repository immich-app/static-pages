import type { DateTimeInput, DateTimeResult } from '../types.js';
import { runRules } from './engine.js';
import { rules } from './rules.js';

export const resolveDateTime = (input: DateTimeInput): DateTimeResult => runRules(input, rules);
