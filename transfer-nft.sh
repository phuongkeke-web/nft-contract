#!/bin/bash

# Transfer an NFT to another address
# Usage: ./transfer-nft.sh <token_id> <from_address> <to_address>

set -e

if [ "$#" -ne 3 ]; then
    echo "Usage: ./transfer-nft.sh <token_id> <from_address> <to_address>"
    echo ""
    echo "Example:"
    echo "  ./transfer-nft.sh 1 GFROM... GTO..."
    exit 1
fi

TOKEN_ID=$1
FROM=$2
TO=$3
CONTRACT_ID=$(cat nft-contract-id.txt)
SOURCE_ACCOUNT="alice"
NETWORK="testnet"

echo "🔄 Transferring NFT..."
echo "   Token ID: $TOKEN_ID"
echo "   From: $FROM"
echo "   To: $TO"
echo ""

stellar contract invoke \
    --id $CONTRACT_ID \
    --source $SOURCE_ACCOUNT \
    --network $NETWORK \
    -- \
    transfer \
    --from $FROM \
    --to $TO \
    --token_id $TOKEN_ID

echo ""
echo "✅ NFT Transferred Successfully!"
echo "   Token ID: $TOKEN_ID"
echo "   New Owner: $TO"
echo ""
echo "🔍 View on Stellar Expert:"
echo "   https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"
echo ""
