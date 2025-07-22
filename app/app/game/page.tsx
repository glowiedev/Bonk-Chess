import Avatar from "@/components/Avatar";
import BaseChessboard from "@/components/BaseChessboard";
import Nameplate from "@/components/Nameplate";

export default async function Page() {
  return (
    <div className="mx-auto lg:max-w-7xl max-w-3xl flex flex-col-reverse md:flex-row w-full mt-2 lg:mt-4">
      <div className="mx-auto lg:mx-0 flex flex-col gap-y-1 max-w-[400px] md:max-w-[600px] lg:max-w-[700px]">
        <Nameplate
          address="gooniejqQ7VEcucGuEXsfGnnveDdQqMFzZoN79SU2jt"
          side="b"
        />
        <div className="mb-[3px]">
          <BaseChessboard />
        </div>
        <Nameplate
          address="gooniejqQ7VEcucGuEXsfGnnveDdQqMFzZoN79SU2jt"
          side="w"
        />
      </div>
    </div>
  );
}
