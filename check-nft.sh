#!/bin/bash

# Check NFT ownership and metadata
# Usage: ./check-nft.sh <token_id>

set -e

if [ "$#" -ne 1 ]; then
    echo "Usage: ./check-nft.sh <token_id>"
    echo ""
    echo "Example:"
    echo "  ./check-nft.sh 1"
    exit 1
fi

TOKEN_ID=$1
CONTRACT_ID=$(cat nft-contract-id.txt)
SOURCE_ACCOUNT="alice"
NETWORK="testnet"

echo "🔍 Checking NFT #$TOKEN_ID..."
echo ""

# Get owner
OWNER=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    owner_of \
    --token_id $TOKEN_ID)

# Get token URI
TOKEN_URI=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    token_uri \
    --token_id $TOKEN_ID)

# Get collection info
NAME=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    name)

SYMBOL=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    symbol)

TOTAL_SUPPLY=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    total_supply)

echo "📋 NFT Information"
echo "   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   Token ID:      $TOKEN_ID"
echo "   Owner:         $OWNER"
echo "   Token URI:     $TOKEN_URI"
echo ""
echo "📦 Collection Information"
echo "   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   Name:          $NAME"
echo "   Symbol:        $SYMBOL"
echo "   Total Supply:  $TOTAL_SUPPLY"
echo ""
echo "🔍 View on Stellar Expert:"
echo "   https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"
echo ""
