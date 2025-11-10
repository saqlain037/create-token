import fs from "fs";
import path from "path";
import { homedir } from "os";
import {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl,
  sendAndConfirmTransaction,
  Transaction,
} from "@solana/web3.js";
import {
  getOrCreateAssociatedTokenAccount,
  transfer,
} from "@solana/spl-token";

async function main() {
  // 1. Connect to devnet
  const connection = new Connection(clusterApiUrl("devnet"), "confirmed");

  // 2. Load your wallet (same as used for minting)
  const keypairPath = path.join(homedir(), ".config", "solana", "id.json");
  const secretKey = Uint8Array.from(
    JSON.parse(fs.readFileSync(keypairPath, "utf8"))
  );
  const fromWallet = Keypair.fromSecretKey(secretKey);

  console.log("Sender pubkey:", fromWallet.publicKey.toBase58());

  // 3. Set mint + recipient
  const mintAddress = new PublicKey(
    "DoTPoMuWexdFrbd5iJFkFar8Yo6JXaPYjdeGoV1CcVjW" // your VaultToken mint
  );

  const recipientAddress = new PublicKey(
    "9sRZ5sBq1K7s2Jf3Qp2F4xU1kVjvCzD6M1YyXh6pN4uE" // TODO: replace with friend's devnet address
  );

  // 4. Get/create token accounts
  const fromTokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    fromWallet,
    mintAddress,
    fromWallet.publicKey
  );

  const toTokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    fromWallet,          // payer for account creation fees
    mintAddress,
    recipientAddress
  );

  console.log("From ATA:", fromTokenAccount.address.toBase58());
  console.log("To ATA:", toTokenAccount.address.toBase58());

  // 5. Build & send transfer of 1 token (NFT has 0 decimals)
  const txSignature = await transfer(
    connection,
    fromWallet,
    fromTokenAccount.address,
    toTokenAccount.address,
    fromWallet.publicKey,
    1 // amount = 1 NFT
  );

  console.log("Transfer signature:", txSignature);
  console.log(
    `Explorer: https://solscan.io/tx/${txSignature}?cluster=devnet`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
