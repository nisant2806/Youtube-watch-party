const express = require("express")
const http = require("http")
const cors = require("cors")
const initializeServer = require("./config/socket")
const roomEvent = require("./sockets/roomEvent")
const playBackEvent = require("./sockets/playbackEvent")
const roleEvent = require("./sockets/roleEvents")
const requestEvent = require("./sockets/requestsEvent")

const app = express()
app.use(express.json())
app.use(cors())

const server = http.createServer(app)

app.get("/", async (req, res) => {
    res.send("Connection is establish")
})

const io = initializeServer(server)

io.on("connection", (socket) => {
    console.log("User Connected", socket.id)

    roomEvent(io, socket)
    playBackEvent(io, socket)
    roleEvent(io, socket)
    requestEvent(io, socket)
})

server.listen(5000, () => {
    console.log("Server is running")
})