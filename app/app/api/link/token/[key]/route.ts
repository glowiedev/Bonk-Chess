import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import OAuth from "oauth-1.0a";
import CryptoJS from "crypto-js";
import {
  AnchorProvider,
  BN,
  BorshInstructionCoder,
  Program,
} from "@coral-xyz/anchor";
import { BonkChess } from "@/lib/idl/bonk_chess";
import idl from "@/lib/idl/bonk_chess.json";
import { AnchorWallet } from "@solana/wallet-adapter-react";
import { Connection, PublicKey } from "@solana/web3.js";
import assert from "assert";

const encryptWithAES = (text: string) => {
  return CryptoJS.AES.encrypt(text, "bonkchess").toString();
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const key = (await params).key;
  try {
    const tx = await program.provider.connection.getTransaction(key, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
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
        }
      }
    }

    const CALLBACK_URL = process.env.CALLBACK_URL + "/api/link";
    const CONSUMER_KEY = process.env.TWITTER_CONSUMER_KEY;
    const CONSUMER_SECRET = process.env.TWITTER_CONSUMER_SECRET;

    if (!CONSUMER_KEY || !CONSUMER_SECRET) {
      return NextResponse.json(
        {
          error:
            "Twitter consumer key or secret not found. Please check your .env.local file.",
        },
        { status: 500 }
      );
    }

    const oauth = new OAuth({
      consumer: {
        key: CONSUMER_KEY,
        secret: CONSUMER_SECRET,
      },
      signature_method: "HMAC-SHA1",
      hash_function(base_string, key) {
        return crypto
          .createHmac("sha1", key)
          .update(base_string)
          .digest("base64");
      },
    });

    const callbackUrl = new URL(CALLBACK_URL);
    callbackUrl.searchParams.set("tx", encryptWithAES(key));
    const requestTokenUrl = "https://api.twitter.com/oauth/request_token";

    const requestData = {
      url: requestTokenUrl,
      method: "POST",
      data: { oauth_callback: callbackUrl.toString() },
    };

    const authHeader = oauth.toHeader(oauth.authorize(requestData));

    const res = await fetch(requestTokenUrl, {
      method: "POST",
      headers: {
        ...authHeader,
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Twitter API Error:", errorText);
      return NextResponse.json(
        {
          error: "Failed to fetch request token from Twitter.",
          details: errorText,
        },
        { status: res.status }
      );
    }

    const responseText = await res.text();
    const params = new URLSearchParams(responseText);

    const oauthToken = params.get("oauth_token");
    const oauthTokenSecret = params.get("oauth_token_secret");
    const oauthCallbackConfirmed = params.get("oauth_callback_confirmed");

    if (oauthToken && oauthCallbackConfirmed === "true") {
      const authorizationUrl = `https://api.twitter.com/oauth/authenticate?oauth_token=${oauthToken}`;
      const response = NextResponse.redirect(authorizationUrl);
      response.cookies.set({
        name: "twitter_oauth_token_secret",
        value: oauthTokenSecret!,
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        path: "/",
        maxAge: 60 * 15,
      });
      return response;
    } else {
      return NextResponse.json(
        {
          error: "Failed to obtain a valid request token from Twitter.",
          details: responseText,
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("An unexpected error occurred:", error);
    return NextResponse.json(
      { error: "An internal server error occurred." },
      { status: 500 }
    );
  }
}
