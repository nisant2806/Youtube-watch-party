const rooms = require("../store/roomStore")

const roleEvent = (io, socket) => {
    socket.on("assign_role", (data) => {
        const roomId = socket.data.roomId
        if (!roomId) return
        const room = rooms.get(roomId)
        if (!room) return
        if (room.hostId !== socket.id) {
            socket.emit("room_error", { message: "Only the host canassign role." })
            return
        }
        const participantsId = data?.participantId
        const role = data?.role
        if (role !== "moderator" && role !== "participant") {
            socket.emit("room_error", { message: "Invalid Role." })
            return
        }
        const participants = room.participants.find((p) => p.id === participantsId)
        if (!participants) return
        if (participants.id === room.hostId) return
        participants.role = role
        io.to(roomId).emit("role_assigned", room)
    })

    socket.on("remove_participants", (data) => {
        const roomId = socket.data.roomId
        if (!roomId) return
        const room = rooms.get(roomId)
        if (!room) return
        if (room.hostId !== socket.id) {
            socket.emit("room_error", { message: "You Cannot remove Participants." })
            return
        }
        const participantsId = data?.participantId
        if (participantsId === room.hostId) return
        const participant = room.participants.find((p) => p.id === participantsId)
        if (!participant) return
        const socketT = io.sockets.sockets.get(participantsId)
        room.participants = room.participants.filter((p) => p.id !== participantsId)
        if (socketT) {
            socketT.leave(roomId)
            delete socketT.data.roomId
            socketT.emit("participant_removed", {
                message: "You were removed by the host."
            })
        }
        room.pending = room.pending.filter((r) => r.participantId !== participantsId)
        io.to(roomId).emit("requests_updated", room.pending)
        io.to(roomId).emit("user_left", room)
    })
}

module.exports = roleEvent