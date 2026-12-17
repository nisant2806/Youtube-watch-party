import Youtube from "react-youtube"
import { useRef, useEffect, useState } from "react"

const opts = {
    height: "390",
    width: "100%",
    playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        playsinline: 1,
        origin: window.location.origin
    }
};

const YoutubeVideo = ({ playbackState }) => {

    const reference = useRef(null)
    const [ready, setReady] = useState(false)
    const [error, setError] = useState("")

    const handleReady = (event) => {
        reference.current = event.target
        setReady(true)
    }

    const getTargetTime = () => {
        if (!playbackState.isPlaying) {
            return playbackState.currentTime
        }

        return playbackState.currentTime +
            Math.max(
                0,
                Date.now() - playbackState.receivedAt
            ) / 1000
    }

    useEffect(() => {
        if (!ready || !reference.current) return
        const player = reference.current
        const targetTime = getTargetTime()
        if (playbackState.isPlaying) {
            player.seekTo(targetTime, true)
            player.playVideo()
        } else {
            player.pauseVideo()

            player.cueVideoById({
                videoId: playbackState.videoId,
                startSeconds: targetTime
            })
        }

    }, [ready, playbackState])

    const handleResync = () => {

        if (!reference.current) return

        reference.current.seekTo(
            getTargetTime(),
            true
        )

        if (playbackState.isPlaying) {
            reference.current.playVideo()
        } else {
            reference.current.pauseVideo()
        }
    }

    return (
        <div>
            <Youtube
                videoId={playbackState.videoId}
                opts={opts}
                onReady={handleReady}
                onError={() =>
                    setError("Unable to play this video.")
                }
            />

            <button
                onClick={handleResync}
                disabled={!ready}
                className="bg-gray-300 rounded-md border-2 border-black p-2 my-3"
            >
                Resync Playback
            </button>

            {error && (
                <p style={{ color: "red" }}>
                    {error}
                </p>
            )}
        </div>
    )
}

export default YoutubeVideo
