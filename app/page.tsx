"use client";
import Image from "next/image";
import folder from "../public/folder.png";

export default function Home() {
  return (
    <main className="mainBody">
      <nav className="absolute bottom-4 left-0 right-0 h-20 bg-card flex items-start justify-around pt-2 px-2">
        <button
          className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-200 invisible`}
        >
          button
        </button>
        <a href="/services">
          <button
            className={`flex text-[11px] flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-200 text-[#D8D8D8] bg-[#212224]`}
          >
            <Image src={folder} width={22} height={22} alt="chuj" />
            Services
          </button>
        </a>
        <button
          className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-200 invisible`}
        >
          button
        </button>
        <button
          className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-200 invisible`}
        >
          button
        </button>
      </nav>
    </main>
  );
}
