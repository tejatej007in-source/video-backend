module.exports = {
  appId: process.env.AGORA_APP_ID,
  appCertificate: process.env.AGORA_APP_CERTIFICATE,
  
  // Token expiration in seconds (default 24 hours)
  tokenExpiration: 86400,
  
  // Default channel settings
  channelProfile: 1, // 1 = Communication (video call)
  
  // Default user role
  role: 1, // 1 = Publisher (host)
};
