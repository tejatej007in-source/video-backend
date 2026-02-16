const { RtcTokenBuilder, RtcRole } = require('agora-access-token');
const agoraConfig = require('../config/agora');

/**
 * Generate Agora RTC token for a channel
 * @param {string} channelName - The channel name
 * @param {string} uid - The user ID (string or number)
 * @param {number} role - RtcRole.PUBLISHER or RtcRole.SUBSCRIBER
 * @returns {string} - The generated token
 */
const generateRtcToken = (channelName, uid, role = RtcRole.PUBLISHER) => {
  // Get current timestamp
  const currentTimestamp = Math.floor(Date.now() / 1000);
  
  // Calculate privilege expire time
  const privilegeExpiredTs = currentTimestamp + agoraConfig.tokenExpiration;
  
  // Convert uid to number if it's a string (Agora requires number for uid)
  const uidNum = typeof uid === 'string' ? parseInt(uid, 10) || 0 : uid;
  
  // Build the token
  const token = RtcTokenBuilder.buildTokenWithUid(
    agoraConfig.appId,
    agoraConfig.appCertificate,
    channelName,
    uidNum,
    role,
    privilegeExpiredTs
  );
  
  return token;
};

/**
 * Generate a unique channel name for a call
 * @returns {string} - Unique channel name
 */
const generateChannelName = () => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `call_${timestamp}_${random}`;
};

/**
 * Get Agora app ID
 * @returns {string} - The Agora app ID
 */
const getAppId = () => agoraConfig.appId;

module.exports = {
  generateRtcToken,
  generateChannelName,
  getAppId,
  RtcRole
};
