import { useState } from "react";

const PlaybackControls = (props) => {
    const { isPlaying, handleTogglePlay, handleSeek, connected, videoId } = props
    const [time, setTime] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!time.trim()) return;

        const seconds = Number(time);

        if (
            !Number.isFinite(seconds) ||
            seconds < 0
        ) return;

        handleSeek(seconds);
    };

    return (
        <div>
            <button
                onClick={handleTogglePlay}
                disabled={!connected || !videoId}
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
                />

                <button disabled={!connected || !videoId}>
                    Seek
                </button>
            </form>
        </div>
    );
};

export default PlaybackControls;