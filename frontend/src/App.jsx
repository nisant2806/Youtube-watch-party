import { useState, useEffect } from "react"
import { useNavigate, Routes, Route } from "react-router"
import React from "react"
import socket from "./services/sockey"
import getYouTubeID from "get-youtube-id"
import Home from "./pages/Home"
const Room = React.lazy(() => import("./pages/Room"))

const initialPlaybackState = {
  videoId: "",
  isPlaying: false,
  currentTime: 0,
  updatedAt: 0,
  receivedAt: 0
};

const App = () => {
  const [connected, setConnected] = useState(socket.connected);
  const [room, setRoom] = useState(null);
  const [username, setUsername] = useState("")
  const [roomId, setRoomId] = useState("")
  const [roomCode, setRoomCode] = useState("")
  const [participants, setParticipants] = useState([])
  const [role, setRole] = useState("")
  const [error, setError] = useState("")
  const [videoUrl, setVideoUrl] = useState("")
  const [playbackState, setPlaybackState] = useState(initialPlaybackState)
  const [requests, setRequests] = useState([])
  const [notification, setNotification] = useState("")

  const navigate = useNavigate()
  const resetUser = () => {
    setRoom(null)
    setRoomId("")
    setUsername("")
    setRoomCode("")
    setParticipants([])
    setRole("")
    setVideoUrl("")
    setPlaybackState(initialPlaybackState)
    setRequests([])
    setNotification("")
  }

  useEffect(() => {
    const createdRoom = (createRoom) => {
      console.log("Room Created:", createRoom);
      setRoom(createRoom);
      setRoomId(createRoom.roomId)
      const roomParticipants = createRoom.participants || [];
      setParticipants(roomParticipants);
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
      setParticipants(roomParticipants)
      setError("");

      const currentUser = roomParticipants.find((p) => p.id === socket.id)
      if (currentUser) {
        setRole(currentUser.role);
      }
    };

    const handleSync = (state) => {
      setPlaybackState({ ...state, receivedAt: Date.now() })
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
    const onRoleAssigned = (updatedRoom) => {
      setRoom(updatedRoom);
      setParticipants(updatedRoom.participants);
      const currentUser =
        updatedRoom.participants.find(
          (p) => p.id === socket.id
        )
      setRole(currentUser?.role || "")
      setError("")
    };

    const onParticipantRemoved = (data) => {
      resetUser()
      setError(
        data?.message || "You were removed."
      )
    }

    const onRequestsUpdated = (updatedRequests) => {
      setRequests(updatedRequests)
    }

    const onRequestResult = (data) => {
      setNotification(data.message)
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
    socket.on("role_assigned", onRoleAssigned)
    socket.on("participant_removed", onParticipantRemoved)
    socket.on("requests_updated", onRequestsUpdated)
    socket.on("request_result", onRequestResult)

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
      socket.off("role_assigned", onRoleAssigned)
      socket.off("participant_removed", onParticipantRemoved)
      socket.off("requests_updated", onRequestsUpdated)
      socket.off("request_result", onRequestResult)
    };
  }, []);

  useEffect(() => {
    if (roomId) {
      navigate("/room", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  }, [roomId, navigate]);

  const isPlaying = playbackState.isPlaying
  const userAccess = role === "host" || role === "moderator"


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
    if (!socket.connected || !userAccess) return;
    if (!playbackState.videoId) {
      setError("Load a video first.");
      return
    }

    socket.emit(isPlaying ? "pause" : "play");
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
    setError("")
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
    if (!socket.connected || !userAccess) return;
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
    if (!socket.connected || !userAccess) return

    if (!playbackState.videoId) {
      setError("Load a video first.")
      return
    }
    const seconds = Number(time)
    if (
      String(time).trim() === "" ||
      !Number.isFinite(seconds) ||
      seconds < 0
    ) {
      setError("Invalid seek time.");
      return
    }
    setError("")
    socket.emit("seek", {
      time: seconds
    })
  }

  const handleRoleAssign = (participantId, role) => {
    if (!socket.connected) return
    if (room?.hostId !== socket.id) return
    socket.emit("assign_role", { participantId, role })
  }

  const handleRemove = (participantId) => {
    if (!socket.connected) return
    if (room?.hostId !== socket.id) return
    socket.emit("remove_participants", { participantId })
  }

  const handleRequest = (action, payload = {}) => {
    if (!socket.connected) return;
    if (role !== "participant") return;
    setError("");
    setNotification("");
    socket.emit("request_action", { action, payload })
  }

  const handleApprove = (requestId) => {
    if (!socket.connected || !userAccess) return;
    socket.emit("approve_request", { requestId })
  }

  const handleReject = (requestId) => {
    if (!socket.connected || !userAccess) return;
    socket.emit("reject_request", { requestId })
  }

  return (
    <Routes>
      <Route path="/" element={<Home username={username} setUsername={setUsername} roomCode={roomCode} setRoomCode={setRoomCode} roomId={roomId} setRoomId={setRoomId} room={room} setRoom={setRoom} connected={connected} setConnected={setConnected} error={error} setError={setError} handleCreateRoom={handleCreateRoom} handleJoinRoom={handleJoinRoom} />} />
      <Route path="/room" element={<Room room={room}
        roomId={roomId}
        role={role}
        participants={participants}
        connected={connected}
        playbackState={playbackState}
        videoUrl={videoUrl}
        setVideoUrl={setVideoUrl}
        userAccess={userAccess}
        error={error}
        handleVideoChange={handleVideoChange}
        handleTogglePlay={handleTogglePlay}
        handleSeek={handleSeek}
        handleLeaveRoom={handleLeaveRoom}
        handleRoleAssign={handleRoleAssign}
        handleRemove={handleRemove}
        requests={requests}
        notification={notification}
        handleRequest={handleRequest}
        handleApprove={handleApprove}
        handleReject={handleReject} />} />
    </Routes>
  );
};

export default App;