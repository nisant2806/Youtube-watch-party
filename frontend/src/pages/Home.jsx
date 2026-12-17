import { useState } from "react"
import Logo from "../assets/YouTube.max-1100x1100.png"
import Img from "../assets/download.svg"
import { FaStopwatch } from "react-icons/fa"
import { FiPlus, FiLogIn, FiX } from "react-icons/fi"
import HowSection from "./HowSection"
import JoinRoom from "./JoinRoom"
import CreateRoom from "./CreateRoom"

const Home = (props) => {
    const { username, setUsername, roomCode, setRoomCode, handleCreateRoom, handleJoinRoom, connected, error, setError } = props
    const [modal, setModal] = useState(null);

    const openModal = (type) => {
        setError("");
        setModal(type);
    };

    const closeModal = () => {
        setModal(null);
        setError("");
    };

    return (
        <div>
            {/* Navigation */}
            <nav className="flex justify-between items-center max-w-7xl mx-auto px-6 py-3">
                <div className="flex items-center gap-2">
                    <img
                        src={Logo}
                        alt="Logo"
                        className="w-18"
                    />
                    <h1 className="text-2xl font-bold font-sans">
                        Youtube Party
                    </h1>
                </div>
                <div>
                    <button
                        onClick={() => openModal("help")}
                        className="text-xl font-bold cursor-pointer"
                    >
                        How it Works
                    </button>
                </div>
            </nav>
            <hr className="text-gray-400" />
            {/* Hero Section */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-7xl mx-auto px-6">
                <div className="p-4 my-12 md:my-30 text-left">
                    <p className="font-semibold bg-[#E6CFE6] w-fit flex items-center gap-2 px-3 py-1 rounded-full">
                        <FaStopwatch />
                        Youtube Watch Party
                    </p>
                    <div className="mt-6 mb-2">
                        <h1 className="text-5xl md:text-[80px] font-bold text-black">
                            Watch YouTube
                            <span className="text-[#8543FF]">
                                {" "}together.
                            </span>
                        </h1>
                    </div>
                    <p className="text-[#494457] my-6 text-2xl">
                        Start a room, invite your friends,
                        and watch in sync.
                        No sign-up needed.
                    </p>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                        {/* Create Room Button */}
                        <button
                            type="button"
                            onClick={() => openModal("create")}
                            className="flex items-center justify-center gap-3 bg-[#7344ED] text-white text-xl font-bold px-8 py-4 rounded-2xl border-2 border-[#211D30] hover:-translate-y-1 active:translate-y-1 transition-all duration-200 cursor-pointer"
                        >
                            <FiPlus size={26} strokeWidth={2.5} />
                            Create Room
                        </button>
                        {/* Join Room Button */}
                        <button
                            type="button"
                            onClick={() => openModal("join")}
                            className="flex items-center justify-center gap-3 bg-white text-[#211D30] text-xl font-bold px-8 py-4 rounded-2xl border-2 border-[#211D30] hover:-translate-y-1 active:translate-y-1 active:shadow-none transition-all duration-200 cursor-pointer"
                        >
                            <FiLogIn size={26} strokeWidth={2.5} />
                            Join Room
                        </button>
                    </div>
                    {/* Connection Status */}
                    <p className="mt-6 flex items-center gap-2 text-sm text-gray-600">
                        <span
                            className={`w-3 h-3 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`}
                        />
                        {connected ? "Connected to server" : "Disconnected from server"}
                    </p>
                </div>
                {/* Hero Image */}
                <div className="mt-8 flex items-center">
                    <img
                        className="w-full max-w-md md:max-w-full h-auto object-contain"
                        src={Img}
                        alt="Watch party illustration"
                    />
                </div>
            </section>
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={closeModal}>
                    <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="relative bg-white w-full max-w-md rounded-3xl border-2 border-[#211D30] p-8" onClick={(e) => e.stopPropagation()} >
                        <button
                            onClick={closeModal}
                            aria-label="Close dialog"
                            className="absolute right-4 top-4 cursor-pointer text-gray-600 hover:text-black"
                        >
                            <FiX size={25} />
                        </button>
                        {/* How It Works */}
                        {modal === "help" ? <HowSection /> : (
                            <>
                                {/* Modal Heading */}
                                <div className="mb-6">
                                    <div className="bg-[#EDE5FF] text-[#7344ED] w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
                                        {modal === "create" ? (
                                            <FiPlus size={30} />
                                        ) : (
                                            <FiLogIn size={30} />
                                        )}
                                    </div>
                                    <h2 id="modal-title" className="text-3xl font-bold">
                                        {modal === "create" ? "Create Room" : "Join Room"}
                                    </h2>
                                    <p className="text-gray-500 mt-2">
                                        {modal === "create" ? "Start your own watch party." : "Enter your friend's room code."}
                                    </p>
                                </div>
                                {/* Create / Join Form */}
                                <form onSubmit={modal === "create" ? handleCreateRoom : handleJoinRoom} className="flex flex-col gap-4" >
                                    <CreateRoom username={username} setUsername={setUsername} />
                                    {modal === "join" && <JoinRoom roomCode={roomCode} setRoomCode={setRoomCode} />}
                                    {error && (
                                        <p className="text-red-600 bg-red-50 p-3 rounded-lg text-sm">
                                            {error}
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={!connected}
                                        className="w-full bg-[#7344ED] text-white font-bold text-lg py-3 rounded-xl border-2 border-[#211D30] shadow-[0_4px_0_0_#211D30] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {modal === "create" ? "Create Room" : "Join Room"}
                                    </button>
                                    {!connected && (
                                        <p className="text-red-500 text-sm text-center">
                                            Server is disconnected.
                                        </p>
                                    )}
                                </form>
                                <p className="text-center text-gray-500 mt-6">
                                    {modal === "create"
                                        ? "Already have a room code?"
                                        : "Want to host a watch party?"}
                                    <button onClick={() => openModal(modal === "create" ? "join" : "create")} className="text-[#7344ED] font-semibold ml-2 cursor-pointer">
                                        {modal === "create" ? "Join Room" : "Create Room"}
                                    </button>
                                </p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
