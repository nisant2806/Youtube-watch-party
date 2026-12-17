const { getAuthorizeRoom, getCurrentPosition, broadcastState, executePlaybackAction } = require("../services/playbackService")

const playBackEvent = (io, socket) => {

    const handleAction = (action, payload = {}) => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const result = executePlaybackAction(room, action, payload)
        if (!result.success) {
            socket.emit("room_error", { "message": result.message })
            return
        }
        broadcastState(io, room)
    }

    socket.on("play", () => {
        handleAction("play")
    })

    socket.on("pause", () => {
        handleAction("pause")
    })

    socket.on("change_video", (data) => {
        handleAction("change_video", data)
    })

    socket.on("seek", (data) => {
        handleAction("seek", data)
    })
}

module.exports = playBackEvent