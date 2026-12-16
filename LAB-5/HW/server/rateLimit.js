import { rateLimit } from 'express-rate-limit';

// One minute windows. public/llms.txt quotes these numbers and a test keeps them in sync.
export const LIMITS = {
  read: { windowMs: 60_000, limit: 120 },
  endorse: { windowMs: 60_000, limit: 100 },
  message: { windowMs: 60_000, limit: 10 },
};

const build = ({ windowMs, limit }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7', // sends Retry-After and RateLimit headers
    legacyHeaders: false,
    message: { error: 'Too many requests' },
  });

// Each route gets its own limiter, so each has its own counters (own bucket per client IP).
export function createRateLimiters(limits = LIMITS) {
  return {
    read: build(limits.read),
    endorse: build(limits.endorse),
    message: build(limits.message),
  };
}
