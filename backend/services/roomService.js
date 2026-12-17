const rooms = require("../store/roomStore")

const getId = () => {
    let roomId;
    do {
        roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    } while (rooms.has(roomId))
    return roomId
}

const removeUserFromRoom = (io, socket) => {
    const roomId = socket.data.roomId
    if (!roomId) return
    const room = rooms.get(roomId)
    if (!room) return
    const participants = room.participants.find((p) => p.id === socket.id)
    if (!participants) return
    if (participants.role === "host") {
        io.to(roomId).emit("room_closed", { message: "Room has been Ended by the Host." })
        for (const p of room.participants) {
            const member = io.sockets.sockets.get(p.id)
            if (member) {
                member.leave(roomId)
                member.data.roomId = null
            }
        }
        rooms.delete(roomId)
        return
    }
    room.participants = room.participants.filter((p) => p.id !== socket.id)
    room.pending = room.pending.filter((r) => r.participantId !== socket.id)
    socket.leave(roomId)
    socket.data.roomId = null
    socket.emit("room_left")
    io.to(roomId).emit("requests_updated", room.pending)
    io.to(roomId).emit("user_left", room)
    if (room.participants.length === 0) {
        rooms.delete(roomId);
        console.log(`Room ${roomId} deleted because it is empty`);
    } else {
        console.log(`${participants.username} left room ${roomId}`);
    }
}

module.exports = { getId, removeUserFromRoom }