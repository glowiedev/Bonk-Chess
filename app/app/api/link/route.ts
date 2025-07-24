import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import OAuth from "oauth-1.0a";
import CryptoJS from "crypto-js";
import {
  AnchorProvider,
  BorshInstructionCoder,
  Program,
} from "@coral-xyz/anchor";
import { BonkChess } from "@/lib/idl/bonk_chess";
import idl from "@/lib/idl/bonk_chess.json";
import { AnchorWallet } from "@solana/wallet-adapter-react";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import assert from "assert";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

const decryptWithAES = (ciphertext: string) => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, "bonkchess");
  const originalText = bytes.toString(CryptoJS.enc.Utf8);
  return originalText;
};

const provider = new AnchorProvider(
  new Connection(process.env.WEB3_ENDPOINT as string),
  {
    publicKey: PublicKey.default,
    signTransaction: () =>
      Promise.reject(new Error("Dummy wallet cannot sign transactions")),
    signAllTransactions: () =>
      Promise.reject(new Error("Dummy wallet cannot sign all transactions")),
  } as AnchorWallet,
  AnchorProvider.defaultOptions()
);
const program = new Program(idl as BonkChess, provider) as Program<BonkChess>;
const coder = new BorshInstructionCoder(idl as BonkChess);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const oauthToken = searchParams.get("oauth_token");
    const oauthVerifier = searchParams.get("oauth_verifier");
    const tx_sig = searchParams.get("tx");
    const oauthTokenSecret = request.cookies.get(
      "twitter_oauth_token_secret"
    )?.value;
    if (!oauthToken || !oauthVerifier || !oauthTokenSecret || !tx_sig) {
      return NextResponse.json(
        {
          error:
            "Callback request is missing required parameters. Please try the authentication process again.",
        },
        { status: 400 }
      );
    }
    const CONSUMER_KEY = process.env.TWITTER_CONSUMER_KEY;
    const CONSUMER_SECRET = process.env.TWITTER_CONSUMER_SECRET;
    if (!CONSUMER_KEY || !CONSUMER_SECRET) {
      return NextResponse.json(
        { error: "Twitter consumer key or secret not found." },
        { status: 500 }
      );
    }
    const oauth = new OAuth({
      consumer: { key: CONSUMER_KEY, secret: CONSUMER_SECRET },
      signature_method: "HMAC-SHA1",
      hash_function(base_string, key) {
        return crypto
          .createHmac("sha1", key)
          .update(base_string)
          .digest("base64");
      },
    });
    const accessTokenUrl = "https://api.twitter.com/oauth/access_token";
    const requestData = {
      url: accessTokenUrl,
      method: "POST",
      data: { oauth_verifier: oauthVerifier },
    };
    const token = { key: oauthToken, secret: oauthTokenSecret };
    const authHeader = oauth.toHeader(oauth.authorize(requestData, token));
    const res = await fetch(accessTokenUrl, {
      method: "POST",
      headers: { ...authHeader },
    });
    if (!res.ok) {
      const errorText = await res.text();
      console.error("Twitter Access Token Error:", errorText);
      return NextResponse.json(
        {
          error: "Failed to exchange request token for access token.",
          details: errorText,
        },
        { status: res.status }
      );
    }
    const responseText = await res.text();
    const params = new URLSearchParams(responseText);
    const finalAccessToken = params.get("oauth_token");
    const finalAccessTokenSecret = params.get("oauth_token_secret");
    const screenName = params.get("screen_name");
    if (!finalAccessToken || !finalAccessTokenSecret) {
      return NextResponse.json(
        { error: "Could not obtain final access token from Twitter." },
        { status: 500 }
      );
    }
    const handle = screenName;
    let playerAddress: PublicKey | undefined = undefined;

    const tx = await program.provider.connection.getTransaction(
      decryptWithAES(tx_sig),
      {
        commitment: "confirmed",
        maxSupportedTransactionVersion: 0,
      }
    );
    assert(tx);
    const accountKeys = tx.transaction.message.getAccountKeys();
    for (const ix of tx.transaction.message.compiledInstructions) {
      const programId = accountKeys.get(ix.programIdIndex);
      if (programId && programId.equals(program.programId)) {
        const ixData = Buffer.from(ix.data);
        const decodedIx = coder.decode(ixData);
        if (decodedIx && decodedIx.name === "verify") {
          //@ts-ignore
          const timestamp = decodedIx.data["timestamp"] as BN;
          let timeNow = Math.floor(Date.now() / 1000);
          assert(timeNow - timestamp.toNumber() < 60);
          playerAddress = accountKeys.get(0);
        }
      }
    }

    if (handle && playerAddress) {
      const [profilePda, _bump] = PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), playerAddress.toBuffer()],
        program.programId
      );
      const [chessProgramDataAddress] = PublicKey.findProgramAddressSync(
        [program.programId.toBuffer()],
        new PublicKey("BPFLoaderUpgradeab1e11111111111111111111111")
      );
      const tx = await program.methods
        .updateHandle(handle)
        .accountsStrict({
          rating: profilePda,
          player: playerAddress,
          authority: new PublicKey(
            "CXbv1dC1xsuy7Yy8xvhFg4d5qUB4haH3KJD1rkqhTGm7"
          ),
          chessProgram: chessProgramDataAddress,
        })
        .transaction();
      await program.provider.connection.sendTransaction(tx, [
        Keypair.fromSecretKey(
          bs58.decode(process.env.AUTHORITY_SECRET as string)
        ),
      ]);
    } else {
      return NextResponse.json(
        { error: "Could not find address." },
        { status: 500 }
      );
    }

    const response = NextResponse.redirect(
      (process.env.CALLBACK_URL as string) +
        "/profile/" +
        playerAddress.toBase58()
    );
    response.cookies.delete("twitter_oauth_token_secret");
    return response;
  } catch (e) {
    console.error("An unexpected error occurred in callback:", e);
    return NextResponse.json(
      { error: "An internal server error occurred." },
      { status: 500 }
    );
  }
}
