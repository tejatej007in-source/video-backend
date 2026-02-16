# Backend - Video Call App

Node.js + Express + MongoDB + Agora WebRTC

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```

3. Get Agora credentials:
   - Create account at https://agora.io
   - Create a project
   - Copy App ID and App Certificate

4. Start MongoDB:
   ```bash
   mongod
   ```

5. Run the server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (auth required)
- `POST /api/auth/logout` - Logout (auth required)

### Calls
- `POST /api/calls/initiate` - Start a new call
- `POST /api/calls/:callId/accept` - Accept incoming call
- `POST /api/calls/:callId/reject` - Reject call
- `POST /api/calls/:callId/end` - End call
- `GET /api/calls/history` - Get call history

### Users
- `GET /api/users/search?q=query` - Search users
- `GET /api/users/:userId` - Get user by ID
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/status` - Update status

## Socket.io Events

### Client → Server
- `join` - Join user's room
- `call:initiate` - Start a call
- `call:accepted` - Accept a call
- `call:rejected` - Reject a call
- `call:ended` - End a call

### Server → Client
- `call:incoming` - Incoming call notification
- `call:accepted` - Call was accepted
- `call:rejected` - Call was rejected
- `call:ended` - Call ended
