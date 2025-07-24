import { Button } from "@/components/Button";
import ClickCopy from "@/components/ClickCopy";
import BaseChessboard from "@/components/BaseChessboard";
import Bonkbot from "@/icons/Bonkbot";
import HandPawn from "@/icons/HandPawn";
import Handshake from "@/icons/Handshake";
import Image from "next/image";
import UsageStatistic from "@/components/UsageStatistic";
import JupiterSwap from "@/components/JupiterSwap";
import { TOKEN_MINT } from "@/lib/utils";
import Link from "next/link";

export default async function Home() {
  return (
    <>
      <JupiterSwap mint={TOKEN_MINT.toBase58()} />
      {/* Board + Play Now */}
      <section className="mx-0 md:mx-auto flex flex-row gap-y-12 justify-center max-w-7xl mt-2 sm:mt-4 md:mt-12 px-6 lg:px-8 py-8">
        <Link
          href={"/game"}
          className="invisible sm:visible max-w-0 mx-0 sm:mx-auto md:max-w-[400px] lg:max-w-[500px] cursor-pointer"
        >
          <BaseChessboard />
        </Link>
        <div className="mx-auto flex flex-col items-center lg:w-1/3">
          <h1 className="mx-auto text-white font-extrabold text-3xl lg:text-4xl text-center w-3/4 sm:w-full mb-0">
            Play Chess on Solana!
          </h1>
          <UsageStatistic />
          <div className="flex flex-col gap-y-4 w-4/5">
            <Button href={"/game"} primary>
              <span className="w-full font-bold text-start text-xl flex flex-row items-center">
                <HandPawn className="w-12 ml-8 lg:ml-16 mr-6" />
                Play Now
              </span>
            </Button>
            <Button href={"/game"}>
              <span className="w-full font-bold text-start text-xl flex flex-row items-center">
                <Handshake className="w-12 ml-8 lg:ml-16 mr-6" />
                Play Friend
              </span>
            </Button>
            <Button href={"/game/trainer"}>
              <span className="w-full font-bold text-start text-xl flex flex-row items-center">
                <Bonkbot className="w-12 ml-8 lg:ml-16 mr-6" />
                Trainer
              </span>
            </Button>
          </div>
        </div>
      </section>
      {/* Token Info */}
      <section className="mx-0 md:mx-auto flex flex-col gap-y-8 items-center max-w-7xl mt-16 md:mt-20 lg:mt-56 px-6 lg:px-8 py-8">
        <h1 className="mx-auto text-white font-extrabold text-4xl text-center w-3/4 sm:w-full tracking-[5%]">
          $BonkChess Token
        </h1>
        <Image
          src={"/images/token.jpg"}
          width={1024}
          height={1024}
          className="w-32 rounded-full select-none pointer-events-none"
          alt="Token Image"
        />
        <ClickCopy
          className="leading-relaxed break-all overflow-hidden line-clamp-1 text-white pointer-events-auto cursor-pointer select-none font-medium text-xl bg-[#1E1E1E] active:bg-[#232323] border-[1.75px] border-solid border-zinc-800 active:border-zinc-700 px-3 py-2 rounded-lg"
          copy="C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        >
          C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk
        </ClickCopy>
        <ul className="list-disc text-white font-medium text-xl w-72 md:w-3/4 lg:w-2/4">
          <li>
            Challenge opponents by placing wagers using the token. Both players
            contribute an equal amount to create the game’s vault.
          </li>
          <li>
            After a match, the winner claims the vault after a 1% prize pool fee
            and a 4-9% token burn are deducted (9% burn for wagers ≤ 500k, 4%
            for wagers {">"} 500k).
          </li>
          <li>
            The prize pool is airdropped to the top 3 players weekly in a
            50/30/20 split for 1st, 2nd and 3rd place.
          </li>
        </ul>
      </section>
    </>
  );
}
