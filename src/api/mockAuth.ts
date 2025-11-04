// src/api/mockAuth.ts
// Simulated OTP backend in-memory store
type OtpEntry = { otp: string; expiresAt: number; attempts: number; sentCount: number };

const OTP_TTL_MS = 3 * 60 * 1000; // 3 minutes
const RESEND_LIMIT_PER_HOUR = 5;

const store: Record<string, OtpEntry> = {}; // key by identifier (email/phone)
const sendTimestamps: Record<string, number[]> = {}; // for rate limiting

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendOtp(identifier: string): Promise<{ success: boolean; otp?: string; error?: string }> {
  // simple rate limit per identifier
  const now = Date.now();
  sendTimestamps[identifier] = (sendTimestamps[identifier] || []).filter(ts => now - ts < 60 * 60 * 1000);
  if (sendTimestamps[identifier].length >= RESEND_LIMIT_PER_HOUR) {
    return { success: false, error: 'Too many OTP requests. Try later.' };
  }

  const otp = generateOtp();
  store[identifier] = { otp, expiresAt: now + OTP_TTL_MS, attempts: 0, sentCount: (store[identifier]?.sentCount || 0) + 1 };
  sendTimestamps[identifier].push(now);
  console.log(`[mockAuth] sendOtp to ${identifier}: ${otp} (expires in 3m)`); // visible log for dev

  // Simulate network delay
  await new Promise(r => setTimeout(r, 500));
  return { success: true, otp }; // returning otp for dev-only visibility
}

export async function verifyOtp(identifier: string, otp: string): Promise<{ success: boolean; token?: string; user?: { id: string; email?: string; phone?: string }; error?: string }> {
  await new Promise(r => setTimeout(r, 300));
  const entry = store[identifier];
  if (!entry) return { success: false, error: 'No OTP requested' };

  if (Date.now() > entry.expiresAt) {
    delete store[identifier];
    return { success: false, error: 'OTP expired' };
  }

  entry.attempts = (entry.attempts || 0) + 1;
  if (entry.attempts > 5) {
    delete store[identifier];
    return { success: false, error: 'Too many attempts, OTP invalidated' };
  }

  if (entry.otp !== otp) {
    return { success: false, error: 'Invalid OTP' };
  }

  // success -> create fake token + user
  const token = `mock-token-${Math.random().toString(36).slice(2, 12)}`;
  const user = { id: 'u_' + Math.random().toString(36).slice(2, 8), email: identifier.includes('@') ? identifier : undefined, phone: identifier.includes('@') ? undefined : identifier };
  delete store[identifier];
  console.log('[mockAuth] verify success', user);
  return { success: true, token, user };
}
