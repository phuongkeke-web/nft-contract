#!/bin/bash

# Mint a new NFT
# Usage: ./mint-nft.sh <recipient_address> <token_uri>

set -e

if [ "$#" -ne 2 ]; then
    echo "Usage: ./mint-nft.sh <recipient_address> <token_uri>"
    echo ""
    echo "Example:"
    echo "  ./mint-nft.sh GXXXXXXX... ipfs://QmYourImageHash"
    exit 1
fi

RECIPIENT=$1
TOKEN_URI=$2
CONTRACT_ID=$(cat nft-contract-id.txt)
SOURCE_ACCOUNT="alice"
NETWORK="testnet"

echo "🎨 Minting NFT..."
echo "   Recipient: $RECIPIENT"
echo "   Token URI: $TOKEN_URI"
echo ""

TOKEN_ID=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    mint \
    --to $RECIPIENT \
    --token_uri "$TOKEN_URI")

echo ""
echo "✅ NFT Minted Successfully!"
echo "   Token ID: $TOKEN_ID"
echo "   Owner: $RECIPIENT"
echo "   URI: $TOKEN_URI"
echo ""
echo "🔍 View on Stellar Expert:"
echo "   https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"
echo ""
