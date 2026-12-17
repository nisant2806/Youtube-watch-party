const { Server } = require("socket.io")

const initializeServer = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "http://localhost:5173"
        },
        transports: ["websocket"]
    });
    return io
}

module.exports = initializeServer