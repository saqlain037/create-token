VaultToken – Devnet NFT Mint & Swap

1. Overview
This repo contains a simple setup for:
Minting an NFT on Solana devnet using a custom Vault image.
Swapping that NFT peer-to-peer with another wallet (e.g. via Discord coordination).
Analyzing the problems with this “manual trading” model.
Proposing an escrow-based solution.

2. What I Built
VaultToken NFT
Name: VaultToken
Symbol: VAULT
Network: Solana Devnet
Mint Address: DoTPoMuWexdFrbd5iJFkFar8Yo6JXaPYjdeGoV1CcVjW
Purpose: Represents a “secure vault” used as the asset for demonstrating NFT swaps.
Scripts
create-nft.ts
Mints the VaultToken NFT using:
Metaplex Umi
Local Solana devnet keypair (~/.config/solana/id.json)
Image at ./assets/vault.png
transfer-nft.ts
Transfers the minted NFT to another devnet wallet (the swap counterparty) using:
@solana/web3.js
@solana/spl-token

3. Problems with the “Manual Discord / Wallet Swap” Model
This week’s assignment also asked to evaluate trading this way. Main issues:
No Trust Minimization
One side can send their NFT and the other never reciprocates.
Entire flow depends on “I promise I’ll send it after.”

No Atomicity
Send/receive happen in two separate txs.
There’s no single transaction that guarantees “both NFTs move or none do.”

Easy to Scam
Fake screenshots of transactions.
Wrong mint address or wrong collection.
Impersonation in DMs (same PFP/name, different wallet).

No Built-in Verification
Traders must manually check mint addresses, metadata, creator, collection.
New users often don’t, and are easy targets.

Human Error
Typos in addresses.
Sending to the wrong wallet = irreversible loss.
Confusion between mainnet/devnet.

No Reputation / Recourse
If the other party rugs you, there’s no protocol-level dispute resolution.
All “agreements” are off-chain social messages.

4. Proposed Solution: Vault / Escrow-Based Trading
Program-Controlled Vault
NFTs are deposited into a program-owned account (a “vault” PDA).
Once inside, neither trader can unilaterally steal both assets.

On-Chain Trade Terms
Escrow state includes:
Maker’s NFT mint(s)
Expected taker NFT mint(s) or token amount
Both participant addresses
Expiry time
All terms are transparent and verifiable.

Atomic Settlement
When taker accepts:
Program checks they provided the required asset(s).
If valid, it transfers:
Maker’s NFT → Taker
Taker’s NFT/asset → Maker
All in one atomic transaction.
If conditions aren’t met, the swap simply doesn’t execute.

Safe Cancellation
If no valid taker appears before expiry:
Maker can call cancelEscrow.
Program returns their NFT from the vault.

Benefits Over Manual Swaps
Trust-minimized: Neither party relies on “I’ll send later.”
Scam-resistant: Terms are enforced by code, not screenshots.
Atomic: No partial fills or one-sided sends.
Auditable: Every escrow + swap is visible on-chain.
Safer UX: Clear flows: deposit → wait → accept or cancel.

NFT: https://solscan.io/token/DoTPoMuWexdFrbd5iJFkFar8Yo6JXaPYjdeGoV1CcVjW?cluster=devnet

NFT Create TX: https://solscan.io/tx/4NJ76veWmqSanf8BGDCF4aLZixWnhLECUAZLuRjZ8xZx11aN6bPgBWdEG6aoEuCiywCgNGPiEaEqXsDfYRTt75MC?cluster=devnet

NFT Transfer TX: https://solscan.io/tx/4mxPuAE2yp4hvzmdbvKERk6XeV2Lmv2iktE3Aa4trLWUVMUY33stAKmZZisvzy2EKyGdR5bvrnbBv9xKJGS7vU43?cluster=devnet