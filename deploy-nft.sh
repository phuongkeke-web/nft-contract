#!/bin/bash

# Deploy NFT Contract to Stellar Testnet
# This script deploys and initializes the NFT contract

set -e

echo "🚀 Deploying Stellar NFT Contract to Testnet..."
echo ""

# Check if stellar CLI is installed
if ! command -v stellar &> /dev/null; then
    echo "❌ Error: stellar CLI is not installed"
    echo "Install it from: https://developers.stellar.org/docs/tools/developer-tools"
    exit 1
fi

# Configuration
NETWORK="testnet"
SOURCE_ACCOUNT="alice"
WASM_PATH="target/wasm32v1-none/release/stellar_nft.wasm"

# Check if WASM file exists
if [ ! -f "$WASM_PATH" ]; then
    echo "❌ WASM file not found at $WASM_PATH"
    echo "Run 'stellar contract build' first"
    exit 1
fi

# Check if alice key exists, if not create it
if ! stellar keys show alice &> /dev/null; then
    echo "Creating alice keypair..."
    stellar keys generate alice --network testnet --fund
    echo ""
fi

echo "📝 Source Account: $(stellar keys address alice)"
echo ""

# Deploy the contract
echo "📦 Deploying NFT contract..."
CONTRACT_ID=$(stellar contract deploy \
    --wasm $WASM_PATH \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK)

if [ -z "$CONTRACT_ID" ]; then
    echo "❌ Deployment failed"
    exit 1
fi

echo "✅ Contract deployed successfully!"
echo "📋 Contract ID: $CONTRACT_ID"
echo ""

# Save contract ID to file
echo "$CONTRACT_ID" > nft-contract-id.txt
echo "💾 Contract ID saved to nft-contract-id.txt"
echo ""

# Initialize the contract
echo "⚙️  Initializing NFT collection..."
ADMIN_ADDRESS=$(stellar keys address alice)

stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    initialize \
    --admin $ADMIN_ADDRESS \
    --name "Stellar NFT Collection" \
    --symbol "SNFT"

echo ""
echo "✅ NFT Contract initialized successfully!"
echo ""
echo "📊 Contract Details:"
echo "   Contract ID: $CONTRACT_ID"
echo "   Admin: $ADMIN_ADDRESS"
echo "   Name: Stellar NFT Collection"
echo "   Symbol: SNFT"
echo ""
echo "🎨 You can now mint NFTs with:"
echo "   ./mint-nft.sh <recipient_address> <token_uri>"
echo ""
echo "🔍 View on Stellar Expert:"
echo "   https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"
echo ""
