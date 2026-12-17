const rooms = require("../store/roomStore")

const getAuthorizeRoom = (socket) => {
    const roomId = socket.data.roomId
    if (!roomId) return
    const room = rooms.get(roomId)
    if (!room) return
    const isMemeber = room.participants.find((p) => p.id === socket.id)
    if (!isMemeber) return
    if (isMemeber.role !== "host" && isMemeber.role !== "moderator") {
        socket.emit("room_error", { message: "You are not Authorized" })
        return
    }
    return room
}
const getCurrentPosition = (state) => {
    if (!state.isPlaying) {
        return state.currentTime
    }
    return state.currentTime + (Date.now() - state.updatedAt) / 1000
}

const getPlayBackSnapShot = (room) => {
    return {
        ...room.playbackState,
        currentTime: getCurrentPosition(room.playbackState),
        updatedAt: Date.now()
    }
}

const broadcastState = (io, room) => {
    io.to(room.roomId).emit(
        "sync_state",
        getPlayBackSnapShot(room)
    );
};

module.exports = { getAuthorizeRoom, getCurrentPosition, getPlayBackSnapShot, broadcastState }