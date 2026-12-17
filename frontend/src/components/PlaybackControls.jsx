import { useState } from "react"

const PlaybackControls = (props) => {
    const { isPlaying, handleTogglePlay, handleSeek, connected, videoId } = props
    const [time, setTime] = useState("")

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!time.trim()) return
        const seconds = Number(time)
        if (
            !Number.isFinite(seconds) ||
            seconds < 0
        ) return
        handleSeek(seconds)
    }
    return (
        <div>
            <button
                onClick={handleTogglePlay}
                disabled={!connected || !videoId}
                className={isPlaying ? "bg-red-400 rounded-xl px-8 py-2 text-lg font-bold my-2 transition-all duration-200 delay-50 hover:scale-110" : "bg-green-400 rounded-xl px-8 py-2 text-lg font-bold my-2 transition-all duration-200 delay-50 hover:scale-110"}
            >
                {isPlaying ? "Pause" : "Play"}
            </button>
            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Time in seconds"
                    value={time}
                    onChange={(e) =>
                        setTime(e.target.value)
                    }
                    className="rdunder-xl border-gray-500 focus:border-gray-500 mx-2"
                />
                <button disabled={!connected || !videoId} className="mx-2">
                    Seek
                </button>
            </form>
        </div>
    )
}

export default PlaybackControls