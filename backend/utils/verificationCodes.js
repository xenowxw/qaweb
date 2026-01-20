// In-memory storage for verification codes
// In production, you might want to use Redis or MongoDB
const verificationCodes = new Map();

// Generate a random 6-digit code
export const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Store verification code with expiration (10 minutes)
export const storeCode = (code) => {
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
  verificationCodes.set(code, {
    expiresAt,
    used: false
  });
  
  // Clean up expired codes periodically
  setTimeout(() => {
    if (verificationCodes.has(code)) {
      verificationCodes.delete(code);
    }
  }, 10 * 60 * 1000);
  
  return code;
};

// Verify and consume code
export const verifyCode = (code) => {
  const codeData = verificationCodes.get(code);
  
  if (!codeData) {
    return { valid: false, message: 'Geçersiz kod' };
  }
  
  if (codeData.used) {
    return { valid: false, message: 'Bu kod zaten kullanıldı' };
  }
  
  if (Date.now() > codeData.expiresAt) {
    verificationCodes.delete(code);
    return { valid: false, message: 'Kodun süresi dolmuş' };
  }
  
  // Mark as used
  codeData.used = true;
  
  return { valid: true, message: 'Kod doğrulandı' };
};

// Clean up old codes (call periodically)
export const cleanupExpiredCodes = () => {
  const now = Date.now();
  for (const [code, data] of verificationCodes.entries()) {
    if (now > data.expiresAt) {
      verificationCodes.delete(code);
    }
  }
};

// Run cleanup every 5 minutes
setInterval(cleanupExpiredCodes, 5 * 60 * 1000);

