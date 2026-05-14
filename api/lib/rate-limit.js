/**
 * Simple in-memory rate limiter for Vercel serverless functions.
 * Note: This resets on each cold start. For production, use Redis or Vercel KV.
 */

const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

export function checkRateLimit(ip) {
    const now = Date.now();
    const key = ip;
    
    const record = attempts.get(key);
    
    if (!record) {
        attempts.set(key, { count: 1, firstAttempt: now });
        return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
    }
    
    // Reset if window has passed
    if (now - record.firstAttempt > WINDOW_MS) {
        attempts.set(key, { count: 1, firstAttempt: now });
        return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
    }
    
    // Check if exceeded
    if (record.count >= MAX_ATTEMPTS) {
        const retryAfter = Math.ceil((WINDOW_MS - (now - record.firstAttempt)) / 1000);
        return { allowed: false, retryAfter };
    }
    
    // Increment
    record.count++;
    return { allowed: true, remaining: MAX_ATTEMPTS - record.count };
}

// Clean up old entries periodically (every hour)
setInterval(() => {
    const now = Date.now();
    for (const [key, record] of attempts.entries()) {
        if (now - record.firstAttempt > WINDOW_MS) {
            attempts.delete(key);
        }
    }
}, 60 * 60 * 1000);
