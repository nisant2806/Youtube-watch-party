const rooms = require("../store/roomStore")
const { randomUUID } = require("crypto")

const { getAuthorizeRoom, executePlaybackAction , broadcastState } = require("../services/playbackService")
const { request } = require("http")

const requestEvent = (io, socket) => {
    socket.on("request_action", (data) => {
        const roomId = socket.data.roomId
        if (!roomId) return
        const room = rooms.get(roomId)
        if (!room) return
        const participant = room.participants.find((p) => p.id === socket.id)
        if (!participant) return
        if (participant.role !== "participant") {
            socket.emit("room_error", { message: "You can directly play or pause the video." })
            return
        }
        const action = data?.action
        const payload = data?.payload || {}
        const allowedActions = [
            "play",
            "pause",
            "seek",
            "change_video"
        ]
        if (!allowedActions.includes(action)) {
            socket.emit("room_error", {
                message: "Invalid request action."
            })
            return
        }
        if (action !== "change_video" && !room.playbackState.videoId) {
            socket.emit("room_error", {
                message: "Load a video first."
            })
            return
        }
        if (action === "seek" && (typeof payload.time !== "number" || !Number.isFinite(payload.time) || payload.time < 0)) {
            socket.emit("room_error", {
                message: "Invalid seek time."
            })
            return
        }
        if (action === "change_video" && (typeof payload.videoId !== "string" || !/^[a-zA-Z0-9_-]{11}$/.test(payload.videoId))) {
            socket.emit("room_error", {
                message: "Invalid video ID."
            })
            return
        }
        const existingRequest = room.pending.some(
            (r) => r.participantId === socket.id
        )
        if (existingRequest) {
            socket.emit("room_error", {
                message: "You already have a pending request."
            })
            return
        }
        const request = {
            requestId: randomUUID(),
            participantId: socket.id,
            username: participant.username,
            action,
            payload: action === "seek"
                ? { time: payload.time }
                : action === "change_video"
                    ? { videoId: payload.videoId }
                    : {},
            createdAt: Date.now()
        }
        room.pending.push(request)

        io.to(roomId).emit(
            "requests_updated",
            room.pending
        )

    })

    socket.on("approve_request", (data) => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const pendingRequests = room.pending.find((p) => p.requestId === data?.requestId)
        if (!pendingRequests) return
        const participant = room.participant.find((p) => p.id === request.participantId)
        room.pending = room.pending.filter((r) => r.requestId !== request.requestId)
        if (!participant) {
            io.to(room.roomId).emit("requests_updated", room.pending)
            return
        }
        const result = executePlaybackAction(room, request.action, request.payload)
        if (result.success) {
            broadcastState(io, room)
        }
        io.to(request.participantId).emit("request_result", { approved: result.success, message: result.success ? "Your request was approved." : result.message }
        )
        io.to(room.roomId).emit("requests_updated", room.pending)
    })

    socket.on("reject_request", (data) => {
        const room = getAuthorizeRoom(socket)
        if (!room) return
        const request = room.pending.find((r) => r.requestId === data?.requestId)
        if (!request) return
        room.pending = room.pending.filter((r) => r.requestId !== request.requestId)
        io.to(request.participantId).emit("request_result", { approved: false, message: "Your request was rejected." })
        io.to(room.roomId).emit("requests_updated", room.pending)
    })
}

module.exports = requestEvent