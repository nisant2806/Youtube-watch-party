const { getAuthorizeRoom, getCurrentPosition, broadcastState } = require("../services/playbackService")

const playBackEvent = (io, socket) => {
    socket.on("play", () => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const state = room.playbackState
        if (!state.videoId) {
            socket.emit("room_error", { message: "Load a video First" })
            return
        }
        if (state.isPlaying) return
        state.isPlaying = true
        state.updatedAt = Date.now()
        broadcastState(io, room)
    })

    socket.on("pause", () => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const state = room.playbackState
        if (!state.isPlaying) return
        state.currentTime = getCurrentPosition(state)
        state.isPlaying = false
        state.updatedAt = Date.now()
        console.log("Paused")
        broadcastState(io, room)
    })

    socket.on("change_video", (data) => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const videoId = data?.videoId
        const isValidVideoId = typeof videoId === "string" && /^[a-zA-Z0-9_-]{11}$/.test(videoId)
        if (!videoId || !isValidVideoId) {
            socket.emit("room_error", { message: "Invalid Youtube Video." })
            return
        }
        const state = room.playbackState
        state.isPlaying = false
        state.currentTime = 0
        state.updatedAt = Date.now()
        state.videoId = videoId
        broadcastState(io, room)
    })

    socket.on("seek", (data) => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const state = room.playbackState
        if (!state.videoId) {
            socket.emit("room_error", { message: "Load a Video first" })
            return
        }

        const time = data?.time
        if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
            socket.emit("room_error", {
                message: "Invalid seek time."
            })
            return
        }
        state.currentTime = time
        state.updatedAt = Date.now()

        broadcastState(io, room)
    })
}

module.exports = playBackEvent