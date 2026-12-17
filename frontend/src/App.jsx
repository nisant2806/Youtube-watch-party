import { useState, useEffect } from "react";
import socket from "./services/sockey";
import YoutubeVideo from "./components/YoutubeVideo"
import getYouTubeID from "get-youtube-id";
import Home from "./pages/Home"

const App = () => {
  const [connected, setConnected] = useState(socket.connected);
  const [room, setRoom] = useState(null);
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [participants, setParticipants] = useState([]);
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [videoUrl, setVideoUrl] = useState("")
  const [playbackState, setPlaybackState] = useState({
    videoId: "",
    isPlaying: false,
    currentTime: 0,
    updatedAt: 0
  })

  const resetUser = () => {
    setRoom(null)
    setRoomId("")
    setUsername("")
    setRoomCode("")
    setParticipants([])
    setRole("")
    setIsPlaying(false)
    setVideoUrl("")
    setVideoId("")
  }

  useEffect(() => {
    const createdRoom = (createRoom) => {
      console.log("Room Created:", createRoom);
      setRoom(createRoom);
      setRoomId(createRoom.roomId);
      const roomParticipants = createRoom.participants || [];
      setParticipants(roomParticipants);
      setIsPlaying(
        createRoom.playbackState.isPlaying
      );
      setError("");
      const currentUser = roomParticipants.find((p) => p.id === socket.id);
      if (currentUser) {
        setRole(currentUser.role);
      }
    };

    const onUserJoined = (updatedRoom) => {
      console.log("User Joined:", updatedRoom);
      setRoom(updatedRoom);
      setRoomId(updatedRoom.roomId);
      const roomParticipants = updatedRoom.participants || [];
      setParticipants(roomParticipants);
      setIsPlaying(
        updatedRoom.playbackState.isPlaying
      );
      setError("");

      const currentUser = roomParticipants.find((p) => p.id === socket.id);
      if (currentUser) {
        setRole(currentUser.role);
      }
    };

    const handleSync = (state) => {
      setPlaybackState(state)
    }

    const errorE = (e) => {
      setError(e.message);
    };

    const onConnect = () => {
      setConnected(true);
    };

    const onDisconnect = () => {
      setConnected(false);
      resetUser()
      setError("You are disconnected.")
    };

    const onRoomLeft = () => {
      console.log("You left the room.")
      resetUser()
    }

    const onUserLeft = (updatedRoom) => {
      console.log("User Left the Room", updatedRoom)
      setRoom(updatedRoom)
      setParticipants(updatedRoom.participants)
      setError("")
    }

    const roomClosed = (data) => {
      console.log("Room Closed", data)
      resetUser()
      setError(data.message || "Room has Closed")
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("room_created", createdRoom);
    socket.on("room_error", errorE);
    socket.on("user_joined", onUserJoined);
    socket.on("room_left", onRoomLeft)
    socket.on("user_left", onUserLeft)
    socket.on("room_closed", roomClosed)
    socket.on("sync_state", handleSync)

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("room_created", createdRoom);
      socket.off("room_error", errorE);
      socket.off("user_joined", onUserJoined);
      socket.off("room_left", onRoomLeft)
      socket.off("user_left", onUserLeft)
      socket.off("room_closed", roomClosed)
      socket.off("sync_state", handleSync)
    };
  }, []);

  const handleVideoId = () => {
    const extractId = getYouTubeID(videoUrl)
    if (extractId) {
      setVideoId(extractId)
    }
  }

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Username is required.");
      return;
    }
    setError("");
    socket.emit("create_room", { username: username.trim() });
  };

  const handleTogglePlay = () => {
    socket.emit(playbackState.isPlaying ? "pause" : "play")
  }

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Username is required.");
      return;
    }
    if (!roomCode.trim()) {
      setError("Room code is required.");
      return;
    }
    setError("");
    socket.emit("join_room", {
      roomId: roomCode.trim().toUpperCase(),
      username: username.trim(),
    });
  };

  const handleLeaveRoom = () => {
    socket.emit("leave_room")
  }

  const handleVideoChange = (e) => {
    e.preventDefault()
    if (!videoUrl.trim()) return
    const id = getYouTubeID(videoUrl.trim())
    if (!id) {
      setError("Invalid Video Link.")
      return
    }
    setError("")
    socket.emit("change_video", { videoId: id })
  }
  const handleSeek = (time) => {
    socket.emit("seek", {
      time: Number(time)
    })
  }

  return (
    <div>
      <h1>YouTube Watch Party</h1>
      <p>Status: {connected ? "Connected" : "Disconnected"}</p>

      {!roomId ? (
        <div>
          {/* Shared Username Input */}
          <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button onClick={handleCreateRoom} disabled={!connected}>Create Room</button>
          <form onSubmit={handleJoinRoom} style={{ marginTop: "10px" }}>
            <input
              type="text"
              placeholder="Enter room code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            />
            <button type="submit">Join Room</button>
          </form>
        </div>
      ) : (
        <div>
          <h2>Room ID: {roomId}</h2>
          <YoutubeVideo playbackState={playbackState} />
          <p>Your Role: {role}</p>
          <p>Host ID: {room?.hostId}</p>
          <p>Status: {isPlaying ? "Playing" : "Paused"}</p>
          <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="Enter Youtube Video Link." />
          <button onClick={handleVideoId}>Apply</button>
          <button onClick={handleLeaveRoom} disabled={!connected}>Leave Room </button>

          {(role === "host" || role === "moderator") && (
            <button onClick={handleTogglePlay} disabled={!connected}>
              {isPlaying ? "Pause" : "Play"}
            </button>
          )}

          <h3>Participants ({participants.length}):</h3>
          <ul>
            {participants.map((p) => (
              <li key={p.id}>
                {p.username} ({p.role})
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
    // <Home />
  );
};

export default App;