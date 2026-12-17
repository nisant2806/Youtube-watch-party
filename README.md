# YouTube Watch Party System

A real-time full-stack web application that allows multiple users to watch YouTube videos together with synchronized playback, room-based communication, role-based access control and participant request approval.

## Live Demo

- Live Application: https://youtube-watch-party-fawn.vercel.app
- GitHub Repository: https://github.com/nisant2806/Youtube-watch-party

## Features

- Create watch party rooms with unique room codes.
- Join existing rooms using a room code.
- Real-time communication using Socket.IO.
- Synchronized video playback across room participants.
- Play, pause, seek and change video functionality.
- Host, Moderator and Participant roles.
- Moderator promotion and demotion.
- Participant removal by the host.
- Participant playback request approval and rejection.
- Playback state synchronization for newly joined participants.
- Automatic participant and request cleanup on leaving or disconnecting.
- Responsive user interface.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Real-time Communication | Socket.IO, WebSockets |
| Video Integration | YouTube IFrame Player API, react-youtube |
| State Management | React Hooks |
| Room Storage | JavaScript Map |
| Routing | React Router |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git and GitHub |

## Role-Based Access Control

| Permission | Host | Moderator | Participant |
|---|---|---|---|
| Watch video | Yes | Yes | Yes |
| Play/Pause directly | Yes | Yes | No |
| Seek directly | Yes | Yes | No |
| Change video directly | Yes | Yes | No |
| Assign roles | Yes | No | No |
| Remove participants | Yes | No | No |
| Request playback changes | Not required | Not required | Yes |
| Approve/Reject requests | Yes | Yes | No |

All sensitive playback and role-management operations are validated on the backend.

## System Architecture

The application follows a client-server architecture using persistent WebSocket connections.

The React frontend communicates with the Node.js backend using Socket.IO events. The backend maintains room information, participants, roles, pending requests and playback state using an in-memory JavaScript Map.

When an authorized user performs a playback action, the backend validates their permissions, updates the room's playback state and broadcasts the updated state to all connected room members.

Each client uses the YouTube IFrame Player API to apply the received playback state.

Video content is streamed directly from YouTube to each browser. The backend only synchronizes playback information.

## Project Structure

    Youtube-watch-party/
    ├── backend/
    │   ├── config/
    │   │   └── socket.js
    │   ├── services/
    │   │   ├── playbackService.js
    │   │   └── roomService.js
    │   ├── sockets/
    │   │   ├── roomEvent.js
    │   │   ├── playbackEvent.js
    │   │   ├── roleEvents.js
    │   │   └── requestsEvent.js
    │   ├── store/
    │   │   └── roomStore.js
    │   ├── server.js
    │   └── package.json
    ├── frontend/
    │   ├── src/
    │   │   ├── assets/
    │   │   ├── components/
    │   │   │   ├── YoutubeVideo.jsx
    │   │   │   ├── PlaybackControls.jsx
    │   │   │   └── Requestpanel.jsx
    │   │   ├── pages/
    │   │   │   ├── Home.jsx
    │   │   │   ├── CreateRoom.jsx
    │   │   │   ├── JoinRoom.jsx
    │   │   │   └── Room.jsx
    │   │   ├── services/
    │   │   │   └── sockey.js
    │   │   ├── App.jsx
    │   │   └── main.jsx
    │   └── package.json
    └── README.md

## How Playback Synchronization Works

The backend maintains a centralized playback state containing:

- videoId — Current YouTube video identifier.
- isPlaying — Current play or pause status.
- currentTime — Stored playback position.
- updatedAt — Timestamp of the last playback update.

When the video is playing, its expected position is calculated by adding the elapsed time since the last update to the stored position.

    currentPosition = currentTime + (Date.now() - updatedAt) / 1000

When the video is paused, the stored position remains unchanged.

The backend broadcasts playback snapshots using the sync_state event. Connected clients receive these snapshots and update their YouTube players.

## Participant Request Approval

Participants cannot directly modify shared playback.

1. A participant submits a playback request.
2. The backend validates and stores the request.
3. The host or moderator receives the pending request.
4. The request is approved or rejected.
5. Approved requests execute the requested playback action.
6. The updated playback state is broadcast to room members.
7. The requesting participant receives a result notification.

Resolved requests are removed from the pending request list to prevent repeated processing.

## Socket.IO Events

| Event | Direction | Description |
|---|---|---|
| create_room | Client → Server | Create a watch party |
| room_created | Server → Client | Confirm room creation |
| join_room | Client → Server | Join an existing room |
| user_joined | Server → Client | Update participant list |
| leave_room | Client → Server | Leave a room |
| user_left | Server → Client | Update remaining participants |
| room_left | Server → Client | Confirm leaving a room |
| room_closed | Server → Client | Notify users of room closure |
| play | Client → Server | Start playback |
| pause | Client → Server | Pause playback |
| seek | Client → Server | Change playback position |
| change_video | Client → Server | Load another video |
| sync_state | Server → Client | Synchronize playback state |
| assign_role | Client → Server | Promote or demote participants |
| role_assigned | Server → Client | Broadcast updated roles |
| remove_participants | Client → Server | Remove a participant |
| participant_removed | Server → Client | Notify removed participant |
| request_action | Client → Server | Request a playback change |
| approve_request | Client → Server | Approve a request |
| reject_request | Client → Server | Reject a request |
| requests_updated | Server → Client | Update pending requests |
| request_result | Server → Client | Notify requester of result |
| room_error | Server → Client | Report validation errors |

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/nisant2806/Youtube-watch-party.git
cd Youtube-watch-party
```

### Backend Setup

```bash
cd backend
npm install
```

Create a .env file inside the backend directory:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a .env file inside the frontend directory:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## How to Use

1. Open the application.
2. Enter your username and create a room.
3. Share the generated room code with friends.
4. Ask friends to join using the room code.
5. Load a valid YouTube video URL.
6. Start watching together.
7. Use host controls to manage participants and moderators.
8. Approve or reject participant playback requests.

## Validation and Testing

The application includes backend validation for:

- Room membership.
- Invalid room codes.
- Duplicate usernames.
- Unauthorized playback operations.
- Unauthorized role changes.
- Invalid YouTube video identifiers.
- Invalid seek positions.
- Duplicate pending requests.
- Repeated request approvals.
- Participant removal and request cleanup.
- Cross-room isolation.

## Challenges and Solutions

| Challenge | Solution |
|---|---|
| Real-time synchronization | Centralized playback state and timestamp-based position calculation |
| Unauthorized playback | Backend role and membership validation |
| Duplicate request processing | Unique request IDs and removal after resolution |
| Room isolation | Socket.IO room-specific broadcasting |
| Participant disconnection | Room membership and pending request cleanup |
| Frontend routing | Navigation based on successful backend responses |

## Known Limitations

- Rooms are stored in memory and are lost when the backend restarts.
- Playback synchronization can be affected by network latency and buffering.
- YouTube autoplay and embedding restrictions may require user interaction.
- The application does not currently support persistent user accounts.
- Hosting startup delays may affect initial connections.

## Future Improvements

- Real-time room chat.
- User authentication.
- Persistent room storage.
- Host ownership transfer.
- Emoji reactions.
- Horizontal scaling using Redis and the Socket.IO Redis Adapter.
- Periodic playback drift correction.

## Author

**Nisant Kumar Tarai**

- GitHub: https://github.com/nisant2806


```mermaid
flowchart TD
    A[Host] --> D[React Frontend]
    B[Moderator] --> D
    C[Participant] --> D

    D <-->|Socket.IO / WebSocket| E[Node.js and Express Server]

    E --> F[Room Events]
    E --> G[Playback Events]
    E --> H[Role Events]
    E --> I[Request Events]

    F --> J[Room Service]
    G --> K[Playback Service]
    H --> L[In-memory Room Store]
    I --> K
    I --> L
    J --> L
    K --> L

    D <-->|YouTube IFrame API| M[YouTube Player]
```
