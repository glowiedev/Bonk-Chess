"use client";

import { Keypair, PublicKey, Signer } from "@solana/web3.js";
import { useState } from "react";

import CryptoJS from "crypto-js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

const encryptWithAES = (text: string) => {
  return CryptoJS.AES.encrypt(text, "bonkchess").toString();
};

const decryptWithAES = (ciphertext: string) => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, "bonkchess");
  const originalText = bytes.toString(CryptoJS.enc.Utf8);
  return originalText;
};

export function saveDelegate(
  game: PublicKey,
  player: PublicKey,
  delegate: Keypair | Signer
) {
  localStorage.setItem(
    `${game.toBase58()}-${player.toBase58()}`,
    encryptWithAES(bs58.encode(delegate.secretKey))
  );
}

export function getDelegate(
  game: PublicKey,
  player: PublicKey
): Signer | undefined {
  let storedPK = localStorage.getItem(
    `${game.toBase58()}-${player.toBase58()}`
  );
  if (storedPK) {
    let decrypted = decryptWithAES(storedPK);
    return Keypair.fromSecretKey(bs58.decode(decrypted));
  }
  return;
}

export function useGameDelegate(
  game: PublicKey,
  player: PublicKey
): Signer | undefined {
  const [keypair, setKeypair] = useState<undefined | Signer>();
  let storedPK = localStorage.getItem(
    `${game.toBase58()}-${player.toBase58()}`
  );
  if (storedPK) {
    let decrypted = decryptWithAES(storedPK);
    setKeypair(Keypair.fromSecretKey(bs58.decode(decrypted)));
  }
  return keypair;
}
