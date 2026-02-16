const express = require('express');
const router = express.Router();
const callController = require('../controllers/callController');
const auth = require('../middleware/auth');

// All call routes are private
router.use(auth);

// @route   POST /api/calls/initiate
// @desc    Initiate a new call
router.post('/initiate', callController.initiateCall);

// @route   POST /api/calls/:callId/accept
// @desc    Accept an incoming call
router.post('/:callId/accept', callController.acceptCall);

// @route   POST /api/calls/:callId/reject
// @desc    Reject an incoming call
router.post('/:callId/reject', callController.rejectCall);

// @route   POST /api/calls/:callId/end
// @desc    End a call
router.post('/:callId/end', callController.endCall);

// @route   GET /api/calls/history
// @desc    Get call history
router.get('/history', callController.getCallHistory);

module.exports = router;
