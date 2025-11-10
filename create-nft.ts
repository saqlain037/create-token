import * as fs from "fs";
import * as path from "path";
import { homedir } from "os";

import {
  createUmi
} from "@metaplex-foundation/umi-bundle-defaults";
import {
  createGenericFile,
  createSignerFromKeypair,
  generateSigner,
  publicKey,
  signerIdentity,
  percentAmount,
} from "@metaplex-foundation/umi";
import { mplTokenMetadata, createNft } from "@metaplex-foundation/mpl-token-metadata";
import { irysUploader } from "@metaplex-foundation/umi-uploader-irys";
import bs58 from "bs58";

/**
 * Mints a VaultToken NFT on Solana devnet using the local keypair
 * at ~/.config/solana/id.json and the image at ./assets/vault.png
 */
const main = async () => {
  // 1. Create Umi client on devnet
  const umi = createUmi("https://api.devnet.solana.com")
    .use(mplTokenMetadata())
    .use(irysUploader());

  // 2. Load wallet from Solana CLI keypair
  const keypairPath = path.join(homedir(), ".config", "solana", "id.json");
  const secretKey = Uint8Array.from(
    JSON.parse(fs.readFileSync(keypairPath, "utf8"))
  );
  const keypair = umi.eddsa.createKeypairFromSecretKey(secretKey);
  const signer = createSignerFromKeypair(umi, keypair);
  umi.use(signerIdentity(signer));

  console.log("Using wallet:", signer.publicKey.toString());

  // 3. Read vault image
  const imagePath = path.join(process.cwd(), "assets", "vault.png");
  const imageBytes = await fs.promises.readFile(imagePath);
  const imageFile = createGenericFile(imageBytes, "vault.png", {
    contentType: "image/png",
  });

  // 4. Upload image to Irys (Bundlr)
  const [imageUri] = await umi.uploader.upload([imageFile]);
  console.log("Image URI:", imageUri);

  // 5. Build & upload metadata JSON
  const metadata = {
    name: "VaultToken",
    symbol: "VAULT",
    description:
      "A vault-themed NFT representing secure, trust-minimized swaps on Solana devnet.",
    image: imageUri,
    attributes: [
      { trait_type: "Use", value: "Escrow Demo" },
      { trait_type: "Network", value: "Solana Devnet" },
    ],
  };

  const metadataFile = createGenericFile(
    Buffer.from(JSON.stringify(metadata)),
    "vault.json",
    { contentType: "application/json" }
  );

  const [metadataUri] = await umi.uploader.upload([metadataFile]);
  console.log("Metadata URI:", metadataUri);

  // 6. Mint NFT
  const mint = generateSigner(umi);

  const tx = await createNft(umi, {
    mint,
    name: metadata.name,
    symbol: metadata.symbol,
    uri: metadataUri,
    sellerFeeBasisPoints: percentAmount(0),
    authority: signer,
    updateAuthority: signer,
  }).sendAndConfirm(umi);

  const sig = bs58.encode(tx.signature);
  console.log("Minted VaultToken NFT!");
  console.log("Mint Address:", mint.publicKey.toString());
  console.log("Tx Signature:", sig);
  console.log(
    `Explorer: https://solscan.io/tx/${sig}?cluster=devnet`
  );
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});