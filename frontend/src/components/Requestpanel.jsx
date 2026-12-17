
import { useState } from "react";
import getYouTubeID from "get-youtube-id";

const RequestPanel = ({
    role,
    requests,
    playbackState,
    connected,
    notification,
    handleRequest,
    handleApprove,
    handleReject
}) => {

    const [seekTime, setSeekTime] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [error, setError] = useState("");

    const userAccess =
        role === "host" || role === "moderator";

    const handleSeekRequest = (e) => {

        e.preventDefault();

        const time = Number(seekTime);

        if (
            !seekTime.trim() ||
            !Number.isFinite(time) ||
            time < 0
        ) {
            setError("Invalid seek time.");
            return;
        }

        setError("");
        handleRequest("seek", { time });
    };

    const handleVideoRequest = (e) => {

        e.preventDefault();

        const videoId = getYouTubeID(videoUrl.trim());

        if (!videoId) {
            setError("Invalid YouTube URL.");
            return;
        }

        setError("");
        handleRequest("change_video", { videoId });
    };

    return (
        <div className="border rounded-xl p-4 mt-4 space-y-4">

            {role === "participant" && (
                <>

                    <h2 className="text-xl font-bold">
                        Request Playback Change
                    </h2>

                    <button
                        disabled={!connected || !playbackState.videoId}
                        onClick={() =>
                            handleRequest(
                                playbackState.isPlaying
                                    ? "pause"
                                    : "play"
                            )
                        }
                        className="bg-purple-600 text-white p-2 rounded-lg disabled:opacity-50"
                    >
                        {playbackState.isPlaying
                            ? "Request Pause"
                            : "Request Play"}
                    </button>

                    <form
                        onSubmit={handleSeekRequest}
                        className="flex flex-wrap gap-2"
                    >

                        <input
                            type="number"
                            min="0"
                            step="any"
                            value={seekTime}
                            placeholder="Time in seconds"
                            onChange={(e) =>
                                setSeekTime(e.target.value)
                            }
                            className="border p-2 rounded-lg"
                        />

                        <button
                            disabled={!connected || !playbackState.videoId}
                            className="bg-purple-100 text-purple-700 p-2 rounded-lg"
                        >
                            Request Seek
                        </button>

                    </form>

                    <form
                        onSubmit={handleVideoRequest}
                        className="flex flex-wrap gap-2"
                    >

                        <input
                            value={videoUrl}
                            placeholder="YouTube URL"
                            onChange={(e) =>
                                setVideoUrl(e.target.value)
                            }
                            className="border p-2 rounded-lg"
                        />

                        <button
                            disabled={!connected}
                            className="bg-purple-100 text-purple-700 p-2 rounded-lg"
                        >
                            Request Video
                        </button>

                    </form>

                </>
            )}

            {userAccess && (
                <>

                    <h2 className="text-xl font-bold">
                        Pending Requests ({requests.length})
                    </h2>

                    {requests.length === 0 && (
                        <p>No pending requests.</p>
                    )}

                    {requests.map((request) => (

                        <div
                            key={request.requestId}
                            className="border rounded-xl p-3"
                        >

                            <p className="font-bold">
                                {request.username}
                            </p>

                            <p>
                                Requested: {request.action}
                            </p>

                            {request.action === "seek" && (
                                <p>
                                    Time: {request.payload.time}s
                                </p>
                            )}

                            {request.action === "change_video" && (
                                <p className="break-all">
                                    Video ID: {request.payload.videoId}
                                </p>
                            )}

                            <div className="flex gap-2 mt-3">

                                <button
                                    disabled={!connected}
                                    onClick={() =>
                                        handleApprove(request.requestId)
                                    }
                                    className="bg-green-600 text-white px-3 py-2 rounded-lg"
                                >
                                    Approve
                                </button>

                                <button
                                    disabled={!connected}
                                    onClick={() =>
                                        handleReject(request.requestId)
                                    }
                                    className="bg-red-600 text-white px-3 py-2 rounded-lg"
                                >
                                    Reject
                                </button>

                            </div>

                        </div>

                    ))}

                </>
            )}

            {error && (
                <p className="text-red-500">{error}</p>
            )}

            {notification && (
                <p className="bg-gray-100 p-3 rounded-lg">
                    {notification}
                </p>
            )}

        </div>
    );
};

export default RequestPanel
