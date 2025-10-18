# 🎨 Stellar NFT Contract

A complete **ERC-721-like NFT (Non-Fungible Token)** smart contract implementation on the Stellar blockchain using Soroban.

## 📋 Overview

This project implements a full-featured NFT contract with:
- ✅ **Minting**: Create unique tokens with metadata URIs
- ✅ **Transfer**: Send NFTs between addresses
- ✅ **Approval**: Approve others to transfer your NFTs
- ✅ **Burn**: Destroy NFTs permanently
- ✅ **Query**: Check ownership, balances, and metadata
- ✅ **Frontend**: React dApp for interacting with the contract

## 🏗️ Project Structure

```
nft-contract/
├── contracts/
│   └── nft/
│       ├── src/
│       │   ├── lib.rs          # Main NFT contract (221 lines)
│       │   └── test.rs         # Unit tests
│       └── Cargo.toml
├── frontend/                   # React + TypeScript frontend
│   ├── src/
│   │   ├── App.tsx            # Main UI
│   │   ├── wallet.ts          # Freighter wallet integration
│   │   └── contracts/nft/     # Generated TypeScript bindings
│   └── package.json
├── deploy-nft.sh              # Deployment script
├── mint-nft.sh                # Mint NFT script
├── transfer-nft.sh            # Transfer NFT script
├── check-nft.sh               # Query NFT script
├── nft-contract-id.txt        # Deployed contract ID
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Stellar CLI** installed ([installation guide](https://developers.stellar.org/docs/tools/developer-tools))
- **Rust** and **Cargo** for building contracts
- **Node.js** and **npm** for the frontend
- **Freighter Wallet** browser extension

### 1️⃣ Build the Contract

```bash
# Build the WASM contract
stellar contract build

# Output: target/wasm32v1-none/release/stellar_nft.wasm
```

### 2️⃣ Deploy to Testnet

```bash
# Deploy and initialize the contract
./deploy-nft.sh

# Contract will be deployed and initialized with:
# - Name: "StellarNFT"
# - Symbol: "SNFT"
# - Admin: alice (created automatically)
```

**Contract ID saved to:** `nft-contract-id.txt`

**Deployed Contract:** `CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7`

### 3️⃣ Interact with the Contract

#### Mint an NFT

```bash
./mint-nft.sh

# Prompts for:
# - Recipient address
# - Token URI (metadata link)
#
# Returns: Token ID (e.g., 1, 2, 3...)
```

#### Transfer an NFT

```bash
./transfer-nft.sh

# Prompts for:
# - From address (owner)
# - To address (recipient)
# - Token ID
```

#### Check NFT Details

```bash
./check-nft.sh

# Shows:
# - Contract metadata (name, symbol)
# - Total supply
# - Query specific token
# - Query address balance
```

### 4️⃣ Run the Frontend

```bash
cd frontend

# Install dependencies
npm install

# Generate TypeScript bindings
cd src/contracts/nft
npm install
npm run build
cd ../../..

# Start dev server
npm run dev

# Open: http://localhost:5173
```

## 📚 Contract Functions

### Core NFT Functions

| Function | Description | Parameters | Returns |
|----------|-------------|------------|---------|
| `initialize` | Initialize NFT collection | `admin, name, symbol` | - |
| `mint` | Create new NFT | `to, token_uri` | `token_id` |
| `transfer` | Transfer NFT ownership | `from, to, token_id` | - |
| `approve` | Approve address for transfer | `owner, approved, token_id` | - |
| `burn` | Destroy NFT | `owner, token_id` | - |

### Query Functions

| Function | Description | Parameters | Returns |
|----------|-------------|------------|---------|
| `owner_of` | Get NFT owner | `token_id` | `Address` |
| `token_uri` | Get metadata URI | `token_id` | `String` |
| `balance_of` | Get NFT count for address | `owner` | `u64` |
| `total_supply` | Get total NFTs minted | - | `u64` |
| `name` | Get collection name | - | `String` |
| `symbol` | Get collection symbol | - | `String` |
| `get_approved` | Get approved address | `token_id` | `Option<Address>` |

## 💡 Usage Examples

### Mint NFT via CLI

```bash
stellar contract invoke \
  --id CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7 \
  --source alice \
  --network testnet \
  -- mint \
  --to GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX \
  --token_uri "ipfs://QmXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
```

### Transfer NFT via CLI

```bash
stellar contract invoke \
  --id CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7 \
  --source alice \
  --network testnet \
  -- transfer \
  --from GXXXXXXXXXXXXXXXXXXXXXXXXXXXXX \
  --to GYYYYYYYYYYYYYYYYYYYYYYYYYYYYY \
  --token_id 1
```

### Query NFT Owner

```bash
stellar contract invoke \
  --id CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7 \
  --network testnet \
  -- owner_of \
  --token_id 1
```

## 🎨 Frontend Features

The React frontend provides:

- 🔗 **Wallet Connection**: Connect via Freighter wallet
- 🎭 **Mint NFTs**: Create new NFTs with metadata
- 📤 **Transfer**: Send NFTs to other addresses
- 👁️ **View**: Browse owned NFTs and metadata
- 🔥 **Burn**: Destroy NFTs you own
- ✅ **Approve**: Grant transfer permissions

### Frontend Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **@stellar/stellar-sdk** - Stellar SDK
- **@stellar/freighter-api** - Wallet integration

## 🔧 Configuration

### Contract Configuration

Located in `deploy-nft.sh`:

```bash
NETWORK="testnet"
SOURCE_ACCOUNT="alice"
NFT_NAME="StellarNFT"
NFT_SYMBOL="SNFT"
```

### Frontend Configuration

Create `frontend/.env`:

```env
VITE_CONTRACT_ID=CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
```

## 🧪 Testing

Run contract tests:

```bash
cd contracts/nft
cargo test

# Or run specific test
cargo test test_mint
cargo test test_transfer
```

## 📦 Build & Deploy Workflow

```bash
# 1. Build contract
stellar contract build

# 2. Optimize WASM (optional)
stellar contract optimize --wasm target/wasm32v1-none/release/stellar_nft.wasm

# 3. Deploy to testnet
./deploy-nft.sh

# 4. Test with scripts
./mint-nft.sh
./check-nft.sh
./transfer-nft.sh

# 5. Run frontend
cd frontend && npm run dev
```

## 🌐 Deployed Contract

- **Network**: Stellar Testnet
- **Contract ID**: `CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7`
- **Collection Name**: StellarNFT
- **Symbol**: SNFT
- **Status**: ✅ Active

View on [Stellar Expert](https://stellar.expert/explorer/testnet/contract/CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7)

## 📖 Documentation

- [Stellar Documentation](https://developers.stellar.org/)
- [Soroban Docs](https://soroban.stellar.org/docs)
- [Smart Contract Reference](https://developers.stellar.org/docs/build/smart-contracts)

## 🛠️ Troubleshooting

### Contract Not Found
```bash
# Verify contract ID
cat nft-contract-id.txt

# Check contract exists
stellar contract inspect --id <CONTRACT_ID> --network testnet
```

### Token Doesn't Exist
Ensure the token ID you're querying has been minted. Check total supply first:
```bash
./check-nft.sh
# Select option 2 for total supply
```

### Frontend Connection Issues
1. Install Freighter wallet
2. Set network to Testnet in Freighter
3. Check `.env` file has correct contract ID
4. Rebuild TypeScript bindings if contract changed

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License

## 🎯 Next Steps

- [ ] Add metadata standards (OpenSea compatibility)
- [ ] Implement operator approvals (approve all)
- [ ] Add royalty support (ERC-2981)
- [ ] Create marketplace integration
- [ ] Add batch minting
- [ ] Implement on-chain metadata storage

---

**Built with ❤️ on Stellar**
