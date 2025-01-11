import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible';

// Create a rate limiter instance
export const rateLimiter = new RateLimiterMemory({
  points: 10, // Number of points
  duration: 1, // Per second
});

// Rate limit by IP
export async function rateLimit(ip: string) {
  try {
    await rateLimiter.consume(ip);
    return { success: true };
  } catch (error) {
    const rateLimiterError = error as RateLimiterRes;
    return {
      success: false,
      error: 'Too many requests. Please try again later.',
      retryAfter: rateLimiterError.msBeforeNext / 1000
    };
  }
}

// Higher limit for authenticated users (if needed)
export const authenticatedRateLimiter = new RateLimiterMemory({
  points: 30, // Higher number of points
  duration: 1, // Per second
});

export async function rateLimitAuthenticated(userId: string) {
  try {
    await authenticatedRateLimiter.consume(userId);
    return { success: true };
  } catch (error) {
    const rateLimiterError = error as RateLimiterRes;
    return {
      success: false,
      error: 'Too many requests. Please try again later.',
      retryAfter: rateLimiterError.msBeforeNext / 1000
    };
  }
}