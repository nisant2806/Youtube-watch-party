const { Server } = require("socket.io")
const dotEnv = require("dotenv")

dotEnv.config()

const initializeServer = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || "http://localhost:5173",
            methods: ["GET", "POST"]
        },
        transports: ["websocket"]
    })
    return io
}

module.exports = initializeServer