import Youtube from "react-youtube"
import { useRef, useEffect } from "react"
const YoutubeVideo = (props) => {
    const { isPlaying, videoId } = props
    const reference = useRef(null)
    const handleReady = (event) => {
        reference.current = event.target
    }

    useEffect(() => {
        if (!reference.current) return;
        if (isPlaying) {
            reference.current?.playVideo()
        } else {
            reference.current?.pauseVideo()
        }
    }, [isPlaying])

    return (
        <div className="">
            <Youtube videoId={videoId} onReady={handleReady} />
        </div>
    )
}

export default YoutubeVideo