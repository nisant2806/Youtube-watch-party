import RequestPanel from "../components/Requestpanel";
import YoutubeVideo from "../components/YoutubeVideo";
import PlaybackControls from "../components/PlaybackControls";

const Room = (props) => {

    const {
        room,
        roomId,
        role,
        participants,
        connected,
        playbackState,
        videoUrl,
        setVideoUrl,
        userAccess,
        error,
        handleVideoChange,
        handleTogglePlay,
        handleSeek,
        handleLeaveRoom,
        handleRoleAssign,
        handleRemove,
        requests,
        notification,
        handleRequest,
        handleApprove,
        handleReject
    } = props;

    if (!roomId) return null;

    return (
        <div className="max-w-7xl mx-auto p-6">

            <div className="flex justify-between items-center mb-6">

                <div>
                    <h1 className="text-3xl font-bold">
                        YouTube Watch Party
                    </h1>

                    <p>Room ID: {roomId}</p>

                    <p>Your Role: {role}</p>

                    <p>
                        {connected
                            ? "Connected"
                            : "Disconnected"}
                    </p>
                </div>

                <button
                    onClick={handleLeaveRoom}
                    disabled={!connected}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg"
                >
                    Leave Room
                </button>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Video Section */}

                <div className="lg:col-span-2">

                    {userAccess && (
                        <form
                            onSubmit={handleVideoChange}
                            className="flex gap-3 mb-4"
                        >
                            <input
                                value={videoUrl}
                                onChange={(e) =>
                                    setVideoUrl(e.target.value)
                                }
                                placeholder="Enter YouTube URL"
                                className="border rounded-lg p-3 flex-1 min-w-0"
                            />

                            <button
                                type="submit"
                                disabled={!connected}
                                className="bg-[#7344ED] text-white px-4 rounded-lg"
                            >
                                Load Video
                            </button>
                        </form>
                    )}
                    {playbackState.videoId ? (
                        <YoutubeVideo
                            key={playbackState.videoId}
                            playbackState={playbackState}
                        />
                    ) : (
                        <div className="bg-gray-100 rounded-xl h-80 flex items-center justify-center">
                            No video loaded yet.
                        </div>
                    )}

                    <p className="my-3">
                        Status: {
                            playbackState.isPlaying
                                ? "Playing"
                                : "Paused"
                        }
                    </p>

                    {userAccess && (
                        <PlaybackControls
                            isPlaying={playbackState.isPlaying}
                            videoId={playbackState.videoId}
                            connected={connected}
                            handleTogglePlay={handleTogglePlay}
                            handleSeek={handleSeek}
                        />
                    )}

                </div>

                {/* Participants Section */}

                <div className="border rounded-xl p-4">

                    <h2 className="text-xl font-bold mb-4">
                        Participants ({participants.length})
                    </h2>

                    {participants.map((p) => (

                        <div
                            key={p.id}
                            className="border-b py-3"
                        >

                            <p className="font-semibold">
                                {p.username}
                            </p>

                            <p className="text-gray-500">
                                {p.role}
                            </p>

                            {role === "host" &&
                                p.id !== room?.hostId && (

                                    <div className="flex flex-wrap gap-2 mt-2">

                                        <button
                                            onClick={() =>
                                                handleRoleAssign(
                                                    p.id,
                                                    p.role === "moderator"
                                                        ? "participant"
                                                        : "moderator"
                                                )
                                            }
                                            className="bg-purple-100 text-purple-700 px-3 py-2 rounded-lg cursor-pointer"
                                        >
                                            {p.role === "moderator"
                                                ? "Demote"
                                                : "Make Moderator"}
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleRemove(p.id)
                                            }
                                            className="bg-red-100 text-red-600 px-3 py-2 rounded-lg cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                )}
                        </div>
                    ))}
                </div>
                <RequestPanel
                    role={role}
                    requests={requests}
                    playbackState={playbackState}
                    connected={connected}
                    notification={notification}
                    handleRequest={handleRequest}
                    handleApprove={handleApprove}
                    handleReject={handleReject}
                />
            </div>
            {error && (
                <p className="text-red-500 mt-4">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Room;
