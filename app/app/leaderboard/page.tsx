"use client";

import Avatar from "@/components/Avatar";
import NameRender from "@/components/NameRender";
import { useProgram } from "@/hooks/useProgram";
import { BonkChess } from "@/lib/idl/bonk_chess";
import { IdlAccounts } from "@coral-xyz/anchor";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import ChevronRight from "@heroicons/react/24/outline/ChevronRightIcon";
import ChevronLeft from "@heroicons/react/24/outline/ChevronLeftIcon";

const decodeHandle = (handleBytes: number[]): string => {
  const byteArray = new Uint8Array(handleBytes);
  const firstNull = byteArray.indexOf(0);
  const relevantBytes =
    firstNull === -1 ? byteArray : byteArray.slice(0, firstNull);
  return new TextDecoder().decode(relevantBytes);
};

const ProfileRow = ({
  profile,
  rank,
  isCurrentUser = false,
}: {
  profile: IdlAccounts<BonkChess>["rating"];
  rank: number;
  isCurrentUser?: boolean;
}) => {
  const handle = decodeHandle(profile.handle);
  const rowClasses = isCurrentUser
    ? "border-y-2 border-primary bg-zinc-700"
    : "border-b border-primary bg-secondary";

  return (
    <tr className={`${rowClasses} transition-colors duration-200`}>
      <td className="py-2 sm:py-4 px-3 sm:px-6 text-center text-white font-bold">
        {rank}
      </td>
      <td className="py-2 sm:py-4 px-3 sm:px-6">
        <div className="flex items-center space-x-4">
          <Avatar
            address={profile.player.toBase58()}
            handle={handle.length > 0 ? handle : undefined}
            className="invisible h-0 w-0 sm:visible sm:h-12 sm:w-12 rounded-md select-none pointer-events-none"
          />
          <span className="font-bold text-sm sm:text-lg text-white overflow-hidden text-ellipsis w-[96px] sm:w-full">
            <NameRender address={profile.player.toBase58()} handle={handle} />
          </span>
          {isCurrentUser && (
            <span className="invisible sm:visible sm:ml-2 w-0 sm:w-auto sm:px-2 sm:py-0.5 text-xs font-semibold bg-primary text-white rounded-full">
              You
            </span>
          )}
        </div>
      </td>
      <td className="sm:py-4 sm:px-6 text-center text-sm sm:text-lg font-semibold text-white">
        {profile.elo}
      </td>
      <td className="sm:py-4 sm:px-6 text-center">
        <Link
          href={"/profile/" + profile.player.toBase58()}
          className="text-white hover:text-gray-300"
        >
          <ChevronRight className="w-6 h-6 inline-block" />
        </Link>
      </td>
    </tr>
  );
};

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-between items-center mt-6 w-full">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center ml-2 px-2 py-2 text-sm font-medium text-white bg-secondary border border-primary rounded-full hover:bg-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <span className="text-sm text-gray-300">
        Page {currentPage} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center mr-2 px-2 py-2 text-sm font-medium text-white bg-secondary border border-primary rounded-full hover:bg-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

type Profile = {
  profile: IdlAccounts<BonkChess>["rating"];
  id: PublicKey;
};

export default function Page() {
  const program = useProgram();
  const { publicKey } = useWallet();
  const [myProfile, setMyProfile] = useState<Profile>();
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [otherProfiles, setOtherProfiles] = useState<Profile[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  useEffect(() => {
    const fetchProfiles = async () => {
      const ratingsData = (await program.account.rating.all())
        .map((cb) => ({
          profile: cb.account,
          id: cb.publicKey,
        }))
        .sort((a, b) => b.profile.elo - a.profile.elo);
      setAllProfiles(ratingsData);
      if (publicKey) {
        const userProfile = ratingsData.find((p) =>
          p.profile.player.equals(publicKey)
        );
        setMyProfile(userProfile);
        setOtherProfiles(
          ratingsData.filter((p) => !p.profile.player.equals(publicKey))
        );
      } else {
        setMyProfile(undefined);
        setOtherProfiles(ratingsData);
      }
    };
    fetchProfiles();
  }, [program, publicKey]);
  const myRank = myProfile
    ? allProfiles.findIndex((p) => p.id.equals(myProfile.id)) + 1
    : 0;
  const totalPages = Math.ceil(otherProfiles.length / itemsPerPage);
  const paginatedProfiles = otherProfiles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };
  return (
    <div className="min-h-[60vh] w-full flex flex-col items-center my-6">
      <div className="w-full max-w-4xl">
        <table className="w-full mx-auto text-sm text-left">
          <thead className="text-xs text-white uppercase">
            <tr>
              <th scope="col" className="py-3 px-6 text-center w-16">
                #
              </th>
              <th scope="col" className="py-3 px-6">
                Handle
              </th>
              <th scope="col" className="py-3 px-6 text-center">
                Elo
              </th>
              <th scope="col" className="py-3 px-6 text-center w-20">
                Profile
              </th>
            </tr>
          </thead>
          <tbody>
            {myProfile && myRank > 0 && (
              <ProfileRow
                profile={myProfile.profile}
                rank={myRank}
                isCurrentUser={true}
              />
            )}
            {paginatedProfiles.map((p, idx) => {
              const baseRank = (currentPage - 1) * itemsPerPage + idx + 1;
              const finalRank =
                myProfile && baseRank >= myRank ? baseRank + 1 : baseRank;

              return (
                <ProfileRow
                  key={p.id.toBase58()}
                  profile={p.profile}
                  rank={finalRank}
                />
              );
            })}
          </tbody>
        </table>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
