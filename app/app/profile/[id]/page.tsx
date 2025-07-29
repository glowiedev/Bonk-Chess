"use client";

import Avatar from "@/components/Avatar";
import { useProgram } from "@/hooks/useProgram";
import { BonkChess } from "@/lib/idl/bonk_chess";
import { BN, IdlAccounts } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import React, { useEffect, useState } from "react";
import NameRender from "@/components/NameRender";
import Link from "next/link";
import Twitter from "@/icons/Twitter";
import TrophyIcon from "@heroicons/react/24/outline/TrophyIcon";
import XMarkIcon from "@heroicons/react/24/outline/XMarkIcon";
import MinusIcon from "@heroicons/react/24/outline/MinusIcon";
import BanknotesIcon from "@heroicons/react/24/outline/BanknotesIcon";
import ArrowUpCircleIcon from "@heroicons/react/24/outline/ArrowUpCircleIcon";
import ArrowDownCircleIcon from "@heroicons/react/24/outline/ArrowDownCircleIcon";
import ChevronRightIcon from "@heroicons/react/24/outline/ChevronRightIcon";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { cn } from "@/lib/utils";
import { Chess } from "chess.js";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";

const decodeHandle = (handleBytes: number[]): string => {
  const byteArray = new Uint8Array(handleBytes);
  const firstNull = byteArray.indexOf(0);
  const relevantBytes =
    firstNull === -1 ? byteArray : byteArray.slice(0, firstNull);
  return new TextDecoder().decode(relevantBytes);
};

type Game = {
  account: IdlAccounts<BonkChess>["game"];
  publicKey: PublicKey;
};

const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  colorClass: string;
}> = ({ icon, label, value, colorClass }) => (
  <div className="bg-secondary rounded-lg p-4 flex flex-col items-center justify-center text-center">
    <div className={`mb-2 ${colorClass}`}>{icon}</div>
    <p className="text-2xl font-bold text-white">{value}</p>
    <p className="text-sm text-white">{label}</p>
  </div>
);

const StatsTab = ({
  wins,
  losses,
  draws,
  wagerVolume,
  wagerWonVolume,
  wagerLossVolume,
}: {
  wins: number;
  losses: number;
  draws: number;
  wagerVolume: number;
  wagerWonVolume: number;
  wagerLossVolume: number;
}) => {
  function formatNumber(num: number) {
    if (typeof num !== "number" || isNaN(num)) {
      return "Invalid Input";
    }
    const formatter = new Intl.NumberFormat("en", {
      notation: "compact",
      compactDisplay: "short",
      maximumFractionDigits: 1,
    });
    return formatter.format(num).replace("K", "k");
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <StatCard
        icon={<TrophyIcon className="h-6 w-6" />}
        label="Wins"
        value={wins}
        colorClass="text-green-400"
      />
      <StatCard
        icon={<XMarkIcon className="h-6 w-6" />}
        label="Losses"
        value={losses}
        colorClass="text-red-400"
      />
      <StatCard
        icon={<MinusIcon className="h-6 w-6" />}
        label="Draws"
        value={draws}
        colorClass="text-yellow-400"
      />
      {wagerVolume > 0 && (
        <>
          <StatCard
            icon={<BanknotesIcon className="h-6 w-6" />}
            label="Wager Volume"
            value={`$${formatNumber(wagerVolume)}`}
            colorClass="text-blue-400"
          />
          <StatCard
            icon={<ArrowUpCircleIcon className="h-6 w-6" />}
            label="Wager Won"
            value={`$${formatNumber(wagerWonVolume)}`}
            colorClass="text-green-400"
          />
          <StatCard
            icon={<ArrowDownCircleIcon className="h-6 w-6" />}
            label="Wager Lost"
            value={`$${formatNumber(wagerLossVolume)}`}
            colorClass="text-red-400"
          />
        </>
      )}
    </div>
  );
};

function getOpponent(
  us: PublicKey,
  white: PublicKey,
  black: PublicKey
): PublicKey {
  if (us.equals(white)) return black;
  if (us.equals(black)) return white;
  return PublicKey.unique();
}

const OngoingTab = ({
  games,
  us,
  we,
}: {
  games: Game[];
  us: string;
  we: string | undefined;
}) => {
  return (
    <div className="space-y-3">
      {games.map((game) => {
        let uspk = new PublicKey(us);
        const opponent = getOpponent(
          uspk,
          game.account.playerWhite,
          game.account.playerBlack
        );
        let chess = new Chess(game.account.fen);
        let myTurn = false;
        try {
          let wepk = new PublicKey(we!);
          let bw = wepk.equals(game.account.playerWhite) ? "w" : "b";
          myTurn = chess.turn() === bw && !chess.isGameOver();
        } catch {}
        return (
          <Link
            href={"/game/" + game.publicKey.toBase58()}
            key={game.publicKey.toBase58()}
            className="bg-secondary rounded-lg p-4 flex items-center justify-between hover:bg-zinc-700/90 transition-colors duration-200 cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <Avatar
                address={opponent.toBase58()}
                className="w-12 h-12 rounded-md"
              />
              <div>
                <p className="font-semibold text-white">
                  <NameRender address={opponent.toBase58()} />
                </p>
              </div>
            </div>
            <div className="text-right flex items-center gap-4">
              {myTurn && (
                <span className="text-sm font-bold text-primary animate-pulse">
                  Your Turn
                </span>
              )}
              <ChevronRightIcon className="h-5 w-5 text-white" />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

const HistoryTab = ({
  win,
  loss,
  draw,
  pk,
}: {
  win: Game[];
  loss: Game[];
  draw: Game[];
  pk: string;
}) => {
  const publicKey = new PublicKey(pk);
  const getResultIcon = (result: "win" | "loss" | "draw") => {
    switch (result) {
      case "win":
        return <TrophyIcon className="h-5 w-5 text-green-500" />;
      case "loss":
        return <XMarkIcon className="h-5 w-5 text-red-500" />;
      case "draw":
        return <MinusIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return null;
    }
  };
  const getOutcome = (game: Game): "win" | "loss" | "draw" => {
    const { status, playerWhite } = game.account;
    if (status.draw) return "draw";
    const isPlayerWhite = publicKey.equals(playerWhite);
    if (status.whiteWon) {
      return isPlayerWhite ? "win" : "loss";
    }
    if (status.blackWon) {
      return isPlayerWhite ? "loss" : "win";
    }
    return "draw";
  };
  let combine = win.concat(loss);
  combine = combine.concat(draw);
  combine = combine.filter(
    (predicate) => !predicate.account.playerBlack.equals(PublicKey.default)
  );
  combine = combine.sort(
    (a, b) =>
      b.account.gameStartTimestamp.toNumber() -
      a.account.gameStartTimestamp.toNumber()
  );
  return (
    <div className="space-y-2">
      {combine.map((game) => {
        let opponent = getOpponent(
          publicKey,
          game.account.playerWhite,
          game.account.playerBlack
        );
        let result = getOutcome(game);
        return (
          <Link
            key={game.publicKey.toBase58()}
            href={"/game/" + game.publicKey.toBase58()}
            className="bg-secondary rounded-lg p-3 flex items-center justify-between hover:bg-zinc-700/90 transition-colors duration-200"
          >
            <div className="flex items-center gap-3">
              {getResultIcon(result)}
              <div>
                <p className="text-white">
                  vs.{" "}
                  <span className="font-semibold">
                    <NameRender address={opponent.toBase58()} />
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <span
                className={`text-sm font-bold capitalize ${
                  result === "win"
                    ? "text-green-400"
                    : result === "loss"
                    ? "text-red-400"
                    : "text-yellow-400"
                }`}
              >
                {result}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  let { id } = React.use(params);
  const program = useProgram();
  const { publicKey, wallet } = useWallet();
  const router = useRouter();
  const profilePublicKey = new PublicKey(id);
  const [profilePda, _bump] = PublicKey.findProgramAddressSync(
    [Buffer.from("rating"), profilePublicKey.toBuffer()],
    program.programId
  );
  const [profile, setProfile] = useState<IdlAccounts<BonkChess>["rating"]>();
  const [games, setGames] = useState<Game[]>([]);
  const [wins, setWins] = useState<Game[]>([]);
  const [losses, setLosses] = useState<Game[]>([]);
  const [draws, setDraws] = useState<Game[]>([]);
  const [onGoing, setOnGoing] = useState<Game[]>([]);
  const [wagerVolume, setWagerVolume] = useState(0);
  const [wagerWonVolume, setWagerWonVolume] = useState(0);
  const [wagerLossVolume, setWagerLossVolume] = useState(0);
  const [handle, setHandle] = useState<undefined | string>();
  useEffect(() => {
    program.account.rating.fetch(profilePda).then(setProfile);
    program.account.game
      .all([{ dataSize: 324 }])
      .then((games) =>
        setGames(
          games.filter(
            (predicate) =>
              (predicate.account.playerBlack.equals(profilePublicKey) ||
                predicate.account.playerWhite.equals(profilePublicKey)) &&
              !predicate.account.playerBlack.equals(PublicKey.default)
          )
        )
      );
  }, [id, program.provider.connection]);
  useEffect(() => {
    let ong = games.filter((predicate) => predicate.account.status.active);
    setOnGoing(ong);
    let drw = games.filter((predicate) => predicate.account.status.draw);
    setDraws(drw);
    let wn = games.filter(
      (predicate) =>
        (predicate.account.status.blackWon ||
          predicate.account.status.whiteWon) &&
        ((predicate.account.playerWhite.equals(profilePublicKey) &&
          predicate.account.status.whiteWon) ||
          (predicate.account.playerBlack.equals(profilePublicKey) &&
            predicate.account.status.blackWon))
    );
    setWins(wn);
    let ls = games.filter(
      (predicate) =>
        (predicate.account.status.blackWon ||
          predicate.account.status.whiteWon) &&
        !(
          (predicate.account.playerWhite.equals(profilePublicKey) &&
            predicate.account.status.whiteWon) ||
          (predicate.account.playerBlack.equals(profilePublicKey) &&
            predicate.account.status.blackWon)
        )
    );
    setLosses(ls);
    let wwv = wn
      .map((callbackfn) => callbackfn.account.wagerAmount.toNumber())
      .reduce((ps, a) => ps + a, 0);
    setWagerWonVolume(wwv);
    let wlv = ls
      .map((callbackfn) => callbackfn.account.wagerAmount.toNumber())
      .reduce((ps, a) => ps + a, 0);
    setWagerLossVolume(wlv);
    let wv = wwv + wlv;
    setWagerVolume(wv);
  }, [games]);
  useEffect(() => {
    if (!profile) return;
    let decoded = decodeHandle(profile.handle);
    setHandle(decoded.length > 0 ? decoded : undefined);
  }, [profile]);
  async function linkTwitter() {
    const tx = await program.methods
      .verify(new BN(Math.floor(Date.now() / 1000)))
      .accountsStrict({
        payer: publicKey!,
      })
      .transaction();
    await wallet?.adapter
      .sendTransaction(tx, program.provider.connection)
      .then((tx) => router.push("/api/link/token/" + tx))
      .catch(() => router.refresh());
  }
  return (
    <div className="min-h-[60vh] p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col items-center sm:items-start sm:flex-row mb-8 p-6">
          <Avatar
            address={profilePublicKey.toBase58()}
            handle={handle}
            className="w-32 h-32 sm:w-48 sm:h-48 rounded-lg mb-4 sm:mb-0 sm:mr-6 select-none pointer-events-none"
          />
          <div className="sm:h-48 flex flex-col text-center sm:text-left w-full">
            <h1 className="text-4xl lg:text-5xl font-bold text-white overflow-x-clip text-ellipsis w-full md:w-[480px]">
              <NameRender
                address={profilePublicKey.toBase58()}
                handle={handle}
              />
            </h1>
            <div className="flex items-center justify-center sm:justify-start mt-2 text-white">
              <span className="text-2xl font-semibold">{profile?.elo} ELO</span>
            </div>
            {handle && (
              <div className="h-full my-4 sm:my-2 flex items-baseline justify-center sm:justify-start sm:items-end">
                <Link
                  href={"https://x.com/" + handle}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-secondary hover:bg-zinc-800/75 w-auto inline-flex items-center gap-2 text-slate-300 font-semibold py-1 px-3 rounded-full text-sm transition-colors duration-200"
                >
                  <Twitter className="h-5 w-5" />
                  <span>@{handle}</span>
                </Link>
              </div>
            )}
            {!handle &&
              profilePublicKey.equals(publicKey || PublicKey.unique()) && (
                <div className="h-full my-4 sm:my-2 flex items-baseline justify-center sm:justify-start sm:items-end">
                  <div
                    onClick={linkTwitter}
                    className="bg-secondary hover:bg-zinc-800/75 w-auto inline-flex items-center gap-2 text-slate-300 font-semibold py-1 px-3 rounded-full text-sm transition-colors duration-200"
                  >
                    <Twitter className="h-5 w-5" />
                    <span>Link Now</span>
                  </div>
                </div>
              )}
          </div>
        </div>

        <div className="w-full">
          <TabGroup>
            <TabList className={"flex space-x-1 rounded-md bg-secondary p1"}>
              <Tab
                key={0}
                className={({ selected }) =>
                  cn(
                    "w-full rounded-l-md py-2.5 text-sm font-medium leading-5 flex items-center justify-center",
                    "focus:ring-0 outline-primary focus:outline-2",
                    selected
                      ? "text-white shadow"
                      : "text-zinc-600 hover:bg-white/[0.12] hover:text-white"
                  )
                }
              >
                Stats
              </Tab>
              <Tab
                key={1}
                className={({ selected }) =>
                  cn(
                    "w-full py-2.5 text-sm font-medium leading-5 flex items-center justify-center",
                    "focus:ring-0 outline-primary focus:outline-2",
                    selected
                      ? "text-white shadow"
                      : "text-zinc-600 hover:bg-white/[0.12] hover:text-white"
                  )
                }
              >
                Ongoing
              </Tab>
              <Tab
                key={2}
                className={({ selected }) =>
                  cn(
                    "w-full rounded-r-md py-2.5 text-sm font-medium leading-5 flex items-center justify-center",
                    "focus:ring-0  outline-primary focus:outline-2",
                    selected
                      ? "text-white shadow"
                      : "text-zinc-600 hover:bg-white/[0.12] hover:text-white"
                  )
                }
              >
                History
              </Tab>
            </TabList>
            <TabPanels className="mt-2">
              <TabPanel className={cn("rounded-xl p-4", "focus:outline-none")}>
                <StatsTab
                  wins={wins.length}
                  losses={losses.length}
                  draws={draws.length}
                  wagerVolume={wagerVolume}
                  wagerWonVolume={wagerWonVolume}
                  wagerLossVolume={wagerLossVolume}
                />
              </TabPanel>
              <TabPanel className={cn("rounded-xl p-4", "focus:outline-none")}>
                <OngoingTab
                  games={onGoing}
                  us={profilePublicKey.toBase58()}
                  we={publicKey?.toBase58()}
                />
              </TabPanel>
              <TabPanel className={cn("rounded-xl p-4", "focus:outline-none")}>
                <HistoryTab
                  win={wins}
                  loss={losses}
                  draw={draws}
                  pk={profilePublicKey.toBase58()}
                />
              </TabPanel>
            </TabPanels>
          </TabGroup>
        </div>
      </div>
    </div>
  );
}
