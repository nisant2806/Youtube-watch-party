const rooms = require("../store/roomStore")
const { getId, removeUserFromRoom } = require("../services/roomService")
const { getPlayBackSnapShot } = require("../services/playbackService")

const roomEvent = (io, socket) => {
    socket.on("create_room", (data) => {
        if (socket.data.roomId) {
            socket.emit("room_error", {
                message: "Leave your current room first."
            });
            return;
        }
        const username = typeof data?.username === "string" ? data.username.trim()
            : "";
        if (!username) {
            socket.emit("room_error", { message: "Username is not provided" })
            return
        }
        const roomId = getId()
        const hostP = {
            id: socket.id,
            username: username,
            role: "host"
        }
        const room = {
            roomId: roomId,
            hostId: socket.id,
            playbackState: {
                isPlaying: false,
                currentTime: 0,
                videoId: "",
                updatedAt: Date.now()
            },
            participants: [hostP],
            pending: []
        }
        rooms.set(roomId, room)
        socket.join(roomId)
        socket.data.roomId = roomId
        console.log(`Room ${roomId} created by ${username} (${socket.id})`)
        socket.emit("room_created", room)
        socket.emit("sync_state", getPlayBackSnapShot(room))
    })

    socket.on("join_room", (data) => {
        if (socket.data.roomId) {
            socket.emit("room_error", {
                message: "Leave your current room first."
            });
            return;
        }
        const username = typeof data?.username === "string" ? data.username.trim() : ""
        if (!username) {
            socket.emit("room_error", { message: "UserName is required." })
            return
        }
        const roomId = typeof data?.roomId === "string" ? data?.roomId?.trim().toUpperCase() : ""
        if (!roomId) {
            socket.emit("room_error", { message: "Room id required." })
            return
        }
        const getRoom = rooms.get(roomId)
        if (!getRoom) {
            socket.emit("room_error", { message: "Room Id is not valid." })
            return
        }
        const alreadyInRoom = getRoom.participants.some(
            (p) => p.id === socket.id || p.username.trim().toLowerCase() === username.toLowerCase()
        );
        if (alreadyInRoom) {
            socket.emit("room_error", { message: "You are already in this room or username is taken." });
            return;
        }
        const newP = {
            id: socket.id,
            username: username,
            role: "participant"
        };
        getRoom.participants.push(newP);
        socket.join(roomId);
        socket.data.roomId = roomId;
        console.log(`${username} (${socket.id}) joined room ${roomId}`);
        io.to(roomId).emit("user_joined", getRoom);
        socket.emit("sync_state", getPlayBackSnapShot(getRoom))
        socket.emit("requests_updated", getRoom.pending)
    })

    socket.on("leave_room", () => {
        removeUserFromRoom(io, socket)
        console.log("User is removed")
    })

    socket.on("disconnect", () => {
        removeUserFromRoom(io, socket)
        console.log("User disconnected", socket.id)
    })
}

module.exports = roomEvent