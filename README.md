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
