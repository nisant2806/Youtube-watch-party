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
}

const executePlaybackAction = (room, action, payload = {}) => {
    const state = room.playbackState;
    if (action !== "change_video" && !state.videoId) {
        return {
            success: false,
            message: "Load a video first."
        }
    }
    switch (action) {
        case "play":
            if (!state.isPlaying) {
                state.isPlaying = true
                state.updatedAt = Date.now()
            }
            break
        case "pause":
            if (state.isPlaying) {
                state.currentTime = getCurrentPosition(state)
                state.isPlaying = false
                state.updatedAt = Date.now()
            }
            break
        case "seek":
            const time = payload?.time
            if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
                return {
                    success: false,
                    message: "Invalid seek time."
                }
            }
            state.currentTime = time
            state.updatedAt = Date.now()
            break
        case "change_video":
            const videoId = payload?.videoId;
            if (
                typeof videoId !== "string" ||
                !/^[a-zA-Z0-9_-]{11}$/.test(videoId)
            ) {
                return {
                    success: false,
                    message: "Invalid YouTube video ID."
                }
            }
            state.videoId = videoId
            state.currentTime = 0
            state.isPlaying = false
            state.updatedAt = Date.now()
            break
        default:
            return {
                success: false,
                message: "Invalid action."
            };
    }
    return {
        success: true
    };
};


module.exports = { getAuthorizeRoom, getCurrentPosition, getPlayBackSnapShot, broadcastState, executePlaybackAction }