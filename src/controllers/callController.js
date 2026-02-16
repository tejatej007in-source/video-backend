const Call = require('../models/Call');
const User = require('../models/User');
const agoraService = require('../services/agoraService');

// @route   POST /api/calls/initiate
// @desc    Initiate a new call
// @access  Private
const initiateCall = async (req, res) => {
  try {
    const { receiverId, type = 'video' } = req.body;
    const callerId = req.userId;
    
    // Validate receiver
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }
    
    // Check if receiver is available
    if (receiver.status === 'busy') {
      return res.status(400).json({
        success: false,
        message: 'User is currently busy.'
      });
    }
    
    // Generate channel name
    const channelName = agoraService.generateChannelName();
    
    // Create call record
    const call = new Call({
      caller: callerId,
      receiver: receiverId,
      channelName,
      type,
      status: 'pending'
    });
    
    await call.save();
    
    // Generate tokens for both users
    const callerToken = agoraService.generateRtcToken(channelName, callerId);
    const receiverToken = agoraService.generateRtcToken(channelName, receiverId);
    
    // Update user statuses
    await User.updateMany(
      { _id: { $in: [callerId, receiverId] } },
      { status: 'busy' }
    );
    
    res.json({
      success: true,
      message: 'Call initiated.',
      data: {
        call,
        agora: {
          appId: agoraService.getAppId(),
          channelName,
          callerToken,
          receiverToken
        }
      }
    });
  } catch (error) {
    console.error('Initiate call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during call initiation.'
    });
  }
};

// @route   POST /api/calls/:callId/accept
// @desc    Accept an incoming call
// @access  Private
const acceptCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.userId;
    
    const call = await Call.findById(callId);
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found.'
      });
    }
    
    // Check if user is the receiver
    if (call.receiver.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this call.'
      });
    }
    
    // Update call status
    call.status = 'ongoing';
    call.startedAt = new Date();
    await call.save();
    
    // Generate fresh token
    const token = agoraService.generateRtcToken(call.channelName, userId);
    
    res.json({
      success: true,
      message: 'Call accepted.',
      data: {
        call,
        agora: {
          appId: agoraService.getAppId(),
          channelName: call.channelName,
          token
        }
      }
    });
  } catch (error) {
    console.error('Accept call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during call acceptance.'
    });
  }
};

// @route   POST /api/calls/:callId/end
// @desc    End a call
// @access  Private
const endCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.userId;
    
    const call = await Call.findById(callId);
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found.'
      });
    }
    
    // Check if user is part of this call
    const isCaller = call.caller.toString() === userId;
    const isReceiver = call.receiver.toString() === userId;
    
    if (!isCaller && !isReceiver) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to end this call.'
      });
    }
    
    // Update call status
    call.status = 'ended';
    call.endedAt = new Date();
    if (!call.startedAt) {
      call.startedAt = call.endedAt;
    }
    await call.save();
    
    // Update user statuses back to online
    await User.updateMany(
      { _id: { $in: [call.caller, call.receiver] } },
      { status: 'online', lastSeen: new Date() }
    );
    
    res.json({
      success: true,
      message: 'Call ended.',
      data: {
        call,
        duration: call.duration
      }
    });
  } catch (error) {
    console.error('End call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during call end.'
    });
  }
};

// @route   POST /api/calls/:callId/reject
// @desc    Reject an incoming call
// @access  Private
const rejectCall = async (req, res) => {
  try {
    const { callId } = req.params;
    const userId = req.userId;
    
    const call = await Call.findById(callId);
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found.'
      });
    }
    
    // Check if user is the receiver
    if (call.receiver.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this call.'
      });
    }
    
    // Update call status
    call.status = 'rejected';
    call.endedAt = new Date();
    await call.save();
    
    // Update user statuses
    await User.updateMany(
      { _id: { $in: [call.caller, call.receiver] } },
      { status: 'online', lastSeen: new Date() }
    );
    
    res.json({
      success: true,
      message: 'Call rejected.'
    });
  } catch (error) {
    console.error('Reject call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during call rejection.'
    });
  }
};

// @route   GET /api/calls/history
// @desc    Get call history
// @access  Private
const getCallHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const { limit = 20, skip = 0 } = req.query;
    
    const calls = await Call.find({
      $or: [{ caller: userId }, { receiver: userId }]
    })
      .populate('caller receiver', 'username displayName avatar')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    res.json({
      success: true,
      data: calls
    });
  } catch (error) {
    console.error('Get call history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error.'
    });
  }
};

module.exports = {
  initiateCall,
  acceptCall,
  endCall,
  rejectCall,
  getCallHistory
};
