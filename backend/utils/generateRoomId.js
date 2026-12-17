const room = require("../store/roomStore")

const getId = () => {
    let roomId;
    do {
        roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    } while (rooms.has(roomId))
    return roomId
}

module.export = getId