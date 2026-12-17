const JoinRoom = (props) => {
    const { roomCode, setRoomCode } = props
    return (
        (
            <div>
                <label className="block font-semibold mb-2">
                    Room Code
                </label>
                <input
                    type="text"
                    placeholder="Enter room code"
                    value={roomCode}
                    onChange={(e) =>
                        setRoomCode(
                            e.target.value.toUpperCase()
                        )
                    }
                    required
                    className="w-full border-2 border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#7344ED] tracking-widest uppercase"
                />
            </div>
        )
    )
}

export default JoinRoom