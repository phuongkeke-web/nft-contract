import { useEffect, useState } from 'react';
import './App.css';
import { getPublicKey, connect, disconnect, signTransaction } from './wallet';
import { Client } from './contracts/nft';

const CONTRACT_ID = 'CACHFBOKQSGQJU3O342OJM2DEAZRPWFXBSJXXHSYWI4TGQUFYRLDXEE7';
const RPC_URL = 'https://soroban-testnet.stellar.org:443';
const NETWORK_PASSPHRASE = 'Test SDF Network ; September 2015';

interface CollectionInfo {
  name: string;
  symbol: string;
  totalSupply: string;
}

interface NFT {
  tokenId: number;
  owner: string;
  tokenUri: string;
}

function App() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [collectionInfo, setCollectionInfo] = useState<CollectionInfo | null>(null);
  const [userNFTs, setUserNFTs] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(false);
  const [mintTo, setMintTo] = useState('');
  const [mintUri, setMintUri] = useState('');
  const [transferTokenId, setTransferTokenId] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const client = new Client({
    contractId: CONTRACT_ID,
    networkPassphrase: NETWORK_PASSPHRASE,
    rpcUrl: RPC_URL,
  });

  const loadData = async (showLoadingState = true) => {
    if (showLoadingState) setLoading(true);
    try {
      // Get collection info
      const [name, symbol, totalSupply] = await Promise.all([
        client.name(),
        client.symbol(),
        client.total_supply(),
      ]);

      setCollectionInfo({
        name: name.result,
        symbol: symbol.result,
        totalSupply: totalSupply.result.toString(),
      });

      // Get user's NFTs if connected
      if (publicKey) {
        const balance = await client.balance_of({ owner: publicKey });
        const nftCount = Number(balance.result);
        
        // For simplicity, we'll just show the user's balance
        // In a real app, you'd need to track token IDs separately
        setUserNFTs([]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      if (showLoadingState) setLoading(false);
    }
  };

  const handleConnect = async () => {
    await connect(async () => {
      const key = await getPublicKey();
      setPublicKey(key);
    });
  };

  const handleDisconnect = async () => {
    await disconnect(async () => {
      setPublicKey(null);
      setUserNFTs([]);
    });
  };

  const handleMint = async () => {
    if (!publicKey || !mintTo || !mintUri) {
      setStatusMessage('Please fill in all fields');
      return;
    }

    setLoading(true);
    setStatusMessage('');
    try {
      client.options.publicKey = publicKey;
      client.options.signTransaction = signTransaction;

      const tx = await client.mint({
        to: mintTo,
        token_uri: mintUri,
      });

      const result = await tx.signAndSend();
      setStatusMessage(`✅ NFT Minted! Token ID: ${result.result}`);
      setMintTo('');
      setMintUri('');
      
      // Reload data after mint
      setTimeout(() => loadData(false), 2000);
    } catch (error: any) {
      console.error('Mint error:', error);
      setStatusMessage(`❌ Mint failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!publicKey || !transferTokenId || !transferTo) {
      setStatusMessage('Please fill in all fields');
      return;
    }

    setLoading(true);
    setStatusMessage('');
    try {
      client.options.publicKey = publicKey;
      client.options.signTransaction = signTransaction;

      const tx = await client.transfer({
        from: publicKey,
        to: transferTo,
        token_id: BigInt(transferTokenId),
      });

      await tx.signAndSend();
      setStatusMessage(`✅ NFT #${transferTokenId} transferred successfully!`);
      setTransferTokenId('');
      setTransferTo('');
      
      // Reload data after transfer
      setTimeout(() => loadData(false), 2000);
    } catch (error: any) {
      console.error('Transfer error:', error);
      setStatusMessage(`❌ Transfer failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initWallet = async () => {
      const key = await getPublicKey();
      setPublicKey(key);
    };
    initWallet();
  }, []);

  useEffect(() => {
    loadData();
    
    // Poll every 10 seconds for real-time updates
    const interval = setInterval(() => {
      loadData(false);
    }, 10000);

    return () => clearInterval(interval);
  }, [publicKey]);

  if (loading && !collectionInfo) {
    return (
      <div className="app">
        <div className="loading">Loading NFT collection data...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>
          🎨 {collectionInfo?.name} ({collectionInfo?.symbol})
        </h1>
        <div className="live-indicator">
          <span className="pulse"></span>
          Live
        </div>
      </header>

      <div className="wallet-section">
        {!publicKey ? (
          <button onClick={handleConnect} className="connect-btn">
            Connect Wallet
          </button>
        ) : (
          <div className="wallet-info">
            <p className="wallet-address">
              Connected: {publicKey.slice(0, 8)}...{publicKey.slice(-8)}
            </p>
            <button onClick={handleDisconnect} className="disconnect-btn">
              Disconnect
            </button>
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total NFTs Minted</div>
          <div className="stat-value">{collectionInfo?.totalSupply || '0'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Collection Name</div>
          <div className="stat-value">{collectionInfo?.name}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Symbol</div>
          <div className="stat-value">{collectionInfo?.symbol}</div>
        </div>
      </div>

      {statusMessage && (
        <div className={`status-message ${statusMessage.startsWith('✅') ? 'success' : 'error'}`}>
          {statusMessage}
        </div>
      )}

      <div className="actions-grid">
        <div className="action-card">
          <h3>🎨 Mint NFT</h3>
          <div className="form-group">
            <label>Recipient Address</label>
            <input
              type="text"
              placeholder="GXXXXXXX..."
              value={mintTo}
              onChange={(e) => setMintTo(e.target.value)}
              disabled={!publicKey || loading}
            />
          </div>
          <div className="form-group">
            <label>Token URI (IPFS or URL)</label>
            <input
              type="text"
              placeholder="ipfs://QmYourHash or https://..."
              value={mintUri}
              onChange={(e) => setMintUri(e.target.value)}
              disabled={!publicKey || loading}
            />
          </div>
          <button
            onClick={handleMint}
            disabled={!publicKey || loading || !mintTo || !mintUri}
            className="action-btn"
          >
            {loading ? 'Processing...' : 'Mint NFT'}
          </button>
          <p className="hint">⚠️ Only admin can mint NFTs</p>
        </div>

        <div className="action-card">
          <h3>🔄 Transfer NFT</h3>
          <div className="form-group">
            <label>Token ID</label>
            <input
              type="number"
              placeholder="0"
              value={transferTokenId}
              onChange={(e) => setTransferTokenId(e.target.value)}
              disabled={!publicKey || loading}
            />
          </div>
          <div className="form-group">
            <label>Recipient Address</label>
            <input
              type="text"
              placeholder="GXXXXXXX..."
              value={transferTo}
              onChange={(e) => setTransferTo(e.target.value)}
              disabled={!publicKey || loading}
            />
          </div>
          <button
            onClick={handleTransfer}
            disabled={!publicKey || loading || !transferTokenId || !transferTo}
            className="action-btn"
          >
            {loading ? 'Processing...' : 'Transfer'}
          </button>
          <p className="hint">💡 You must own the NFT to transfer it</p>
        </div>
      </div>

      <footer>
        <p>
          Contract ID:{' '}
          <a
            href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT_ID}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {CONTRACT_ID.slice(0, 8)}...{CONTRACT_ID.slice(-8)}
          </a>
        </p>
        <p>
          Network: <strong>Stellar Testnet</strong>
        </p>
      </footer>
    </div>
  );
}

export default App;
