// Generate a 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Get OTP expiry time (10 minutes from now)
const getOTPExpiry = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 10);
    return now;
};

// Validate OTP
const isOTPExpired = (expiryTime) => {
    return new Date() > new Date(expiryTime);
};

module.exports = {
    generateOTP,
    getOTPExpiry,
    isOTPExpired
};
