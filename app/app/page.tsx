import { Button } from "@/components/Button";
import GameChessboard from "@/components/GameChessboard";
import Bonkbot from "@/icons/Bonkbot";
import HandPawn from "@/icons/HandPawn";
import Handshake from "@/icons/Handshake";

export default async function Home() {
  return (
    <>
      {/* Board + Play Now */}
      <section className="mx-0 md:mx-auto flex flex-row gap-y-12 justify-center max-w-7xl mt-2 sm:mt-4 md:mt-12 px-6 lg:px-8 py-8">
        <div className="invisible sm:visible max-w-0 mx-0 sm:mx-auto md:max-w-[400px] lg:max-w-[500px] cursor-pointer">
          <GameChessboard />
        </div>
        <div className="mx-auto flex flex-col items-center">
          <h1 className="mx-auto text-white font-extrabold text-3xl text-center w-3/4 sm:w-full mb-8">
            Play Chess on Solana!
          </h1>
          <div className="flex flex-col gap-y-4 w-4/5">
            <Button primary>
              <span className="w-full font-bold text-start text-xl flex flex-row items-center">
                <HandPawn className="w-12 ml-8 mr-6" />
                Play Now
              </span>
            </Button>
            <Button>
              <span className="w-full font-bold text-start text-xl flex flex-row items-center">
                <Handshake className="w-12 ml-8 mr-6" />
                Play Friend
              </span>
            </Button>
            <Button>
              <span className="w-full font-bold text-start text-xl flex flex-row items-center">
                <Bonkbot className="w-12 ml-8 mr-6" />
                Trainer
              </span>
            </Button>
          </div>
        </div>
      </section>
      {/* Token Info */}
      <section></section>
    </>
  );
}
