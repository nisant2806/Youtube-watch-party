const CreateRoom = (props) => {
    const { username, setUsername } = props
    return (
        <div>
            <label className="block font-semibold mb-2">
                Your Name
            </label>
            <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) =>
                    setUsername(e.target.value)
                }
                required
                autoFocus
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#7344ED]"
            />
        </div>
    )

}
export default CreateRoom