import Youtube from "react-youtube"
import { useRef, useEffect } from "react"
const YoutubeVideo = (props) => {
    const { playBackState } = props
    const reference = useRef(null)
    const handleReady = (event) => {
        reference.current = event.target
    }

    useEffect(() => {
        if (!reference.current) return;
        if (playBackState.isPlaying) {
            reference.current?.playVideo()
        } else {
            reference.current?.pauseVideo()
        }
    }, [playBackState.isPlaying])

    return (
        <div className="">
            <Youtube videoId={playBackState.videoId} onReady={handleReady} />
        </div>
    )
}

export default YoutubeVideo