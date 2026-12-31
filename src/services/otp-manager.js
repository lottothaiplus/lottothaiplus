/**
 * OTP Manager Service
 * Manages one-time passwords for PIN resets and authentication verification.
 */
const crypto = require('crypto');

class OTPManager {
  constructor(expiryMinutes = 5, maxAttempts = 3) {
    this.expiryDuration = expiryMinutes * 60 * 1000;
    this.maxAttempts = maxAttempts;
    this.otpStore = new Map(); // key: requestId -> { userId, otp, expiresAt, attempts, createdIp }
    this.rateLimits = new Map(); // key: identifier (ip or user) -> { count, windowStart }
    
    // Auto cleanup expired OTPs every 2 minutes
    setInterval(() => this.cleanup(), 2 * 60 * 1000);
  }

  /**
   * Check rate limit: max 3 requests per 15 minutes
   */
  isRateLimited(identifier) {
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const maxRequests = 3;

    const record = this.rateLimits.get(identifier) || { count: 0, windowStart: now };
    if (now - record.windowStart > windowMs) {
      record.count = 0;
      record.windowStart = now;
    }

    if (record.count >= maxRequests) {
      return true;
    }
    return false;
  }

  recordRequest(identifier) {
    const now = Date.now();
    const record = this.rateLimits.get(identifier) || { count: 0, windowStart: now };
    record.count++;
    this.rateLimits.set(identifier, record);
  }

  /**
   * Generate 6-digit cryptographic OTP
   */
  generate(userId, userIp = 'local') {
    const requestId = crypto.randomBytes(16).toString('hex');
    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + this.expiryDuration;

    this.otpStore.set(requestId, {
      userId,
      otp,
      expiresAt,
      attempts: 0,
      createdIp: userIp
    });

    this.recordRequest(userId);
    if (userIp) this.recordRequest(userIp);

    return { requestId, otp, expiresAt };
  }

  /**
   * Verify provided OTP against requestId
   */
  verify(requestId, inputOtp) {
    if (!requestId || !this.otpStore.has(requestId)) {
      return { valid: false, message: 'คำขอไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอรหัส OTP ใหม่อีกครั้ง' };
    }

    const record = this.otpStore.get(requestId);
    if (Date.now() > record.expiresAt) {
      this.otpStore.delete(requestId);
      return { valid: false, message: 'รหัส OTP หมดอายุแล้ว (อายุการใช้งาน 5 นาที) กรุณาขอรหัสใหม่' };
    }

    record.attempts++;
    if (record.attempts > this.maxAttempts) {
      this.otpStore.delete(requestId);
      return { valid: false, message: 'ป้อนรหัส OTP ผิดเกินจำนวนครั้งที่กำหนด กรุณาขอรหัสใหม่อีกครั้ง' };
    }

    if (record.otp !== String(inputOtp).trim()) {
      const remaining = this.maxAttempts - record.attempts;
      return { 
        valid: false, 
        message: `รหัส OTP ไม่ถูกต้อง (เหลือโอกาสลองอีก ${remaining} ครั้ง)`,
        attemptsLeft: remaining
      };
    }

    // Success: Consume OTP
    const userId = record.userId;
    this.otpStore.delete(requestId);
    return { valid: true, userId };
  }

  cleanup() {
    const now = Date.now();
    for (const [requestId, record] of this.otpStore.entries()) {
      if (now > record.expiresAt) {
        this.otpStore.delete(requestId);
      }
    }
  }
}

module.exports = new OTPManager(5, 3);
