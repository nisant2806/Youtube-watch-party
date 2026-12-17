import Logo from "../assets/YouTube.max-1100x1100.png"
import Img from "../assets/download.svg"
import { FaStopwatch } from 'react-icons/fa'
import { FiPlus, FiLogIn } from "react-icons/fi";

const Home = () => {
    return (
        <div className="">
            <nav className="flex justify-between mx-50 my-3">
                <div className="flex justify-item-center gap-2">
                    <img src={Logo} alt="Logo" className="w-18" />
                    <h1 className="text-2xl my-5 font-bold font-sans">Youtube Party</h1>
                </div>
                <div className="">
                    <button className="text-2xl my-5 font-bold font-sans cursor-pointer">How it Works</button>
                </div>
            </nav>
            <hr className="text-5xl text-gray-400" />
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mx-30">
                <div className="sm:col-span-2 md:col-span-1 p-4 ml-12 my-30 text-left">
                    <p className="font-semibold bg-[#E6CFE6] w-fit flex items-center gap-2 px-3 py-1 rounded-full"><span><FaStopwatch /></span>Youtube Watch Party</p>
                    <div className="mt-6 mb-2 text-5xl">
                        <h1 className="text-[80px] font-bold text-black">Watch YouTube<span className="text-[#8543FF]"> together.</span></h1>
                    </div>
                    <p className="text-[#494457] my-6 text-2xl">Start a room, invite your friends, and watch in perfect sync. No sign-up needed.</p>
                    <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2'>
                        <button
                            type="button"
                            className="flex items-center justify-center gap-3 bg-[#7344ED] text-white text-xl font-bold px-8 py-4 rounded-2xl border-2 border-[#211D30] shadow-[0_5px_0_0_#211D30] hover:-translate-y-1 active:translate-y-1 active:shadow-none transition-all duration-200 cursor-pointer">
                            <FiPlus size={26} strokeWidth={2.5} />
                            Create Room
                        </button>
                        <button
                            type="button"
                            className="flex items-center justify-center gap-3 bg-white text-[#211D30] text-xl font-bold px-8 py-4 rounded-2xl border-2 border-[#211D30] shadow-[0_5px_0_0_#211D30] hover:-translate-y-1 active:translate-y-1 active:shadow-none transition-all duration-200 cursor-pointer">
                            <FiLogIn size={26} strokeWidth={2.5} />
                            Join Room
                        </button>
                    </div>
                </div>
                <div className='col-span-1 mt-8'>
                    <img className='w-full max-w-md md:max-w-full h-auto object-contain' src={Img} alt="image" />
                </div>
            </section >
        </div >
    )
}

export default Home