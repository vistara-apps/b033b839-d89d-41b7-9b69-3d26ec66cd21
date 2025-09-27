# ChronoDraw - Verifiably Fair Draws

A platform for creating and participating in transparent, secure, and privacy-preserving lotteries and prize draws, optimized for Base Wallet MiniApps.

## Features

- **Verifiable Randomness**: Uses Chainlink VRF for cryptographically secure random number generation
- **Decentralized Identity**: DID-based participant verification without collecting PII
- **Smart Contract Automation**: Automatic prize distribution to winners
- **Base MiniApp Integration**: Seamless wallet-native experience
- **Farcaster Frames**: Social interaction support
- **Organizer Dashboard**: Easy draw creation and management

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Blockchain**: Base Network, Solidity
- **Smart Contracts**: Chainlink VRF, OpenZeppelin
- **Wallet Integration**: Coinbase OnchainKit, Wagmi, Viem
- **Social**: Farcaster Frames

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Hardhat (for contract development)
- A Base network wallet with test ETH

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd chronodraw
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env.local
```

4. Configure your environment variables in `.env.local`:
```env
# Base Network
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
BASE_RPC_URL=https://mainnet.base.org

# Smart Contracts (after deployment)
NEXT_PUBLIC_CHRONODRAW_ADDRESS=0x...
NEXT_PUBLIC_DID_REGISTRY_ADDRESS=0x...

# Platform Wallet
PLATFORM_PRIVATE_KEY=your_private_key

# APIs
NEXT_PUBLIC_ONCHAINKIT_API_KEY=your_api_key
BASESCAN_API_KEY=your_api_key
```

### Smart Contract Development

1. Install Hardhat dependencies:
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @openzeppelin/contracts @chainlink/contracts
```

2. Compile contracts:
```bash
npx hardhat compile
```

3. Deploy to Base Sepolia (testnet):
```bash
npx hardhat run scripts/deploy.ts --network baseSepolia
```

4. Deploy to Base Mainnet:
```bash
npx hardhat run scripts/deploy.ts --network base
```

### Running the Application

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Smart Contracts

### ChronoDraw.sol
Main contract handling draw creation, participant entry, and prize distribution.

**Key Features:**
- Draw creation with customizable parameters
- Participant verification using DID tokens
- Chainlink VRF integration for randomness
- Automatic prize distribution
- Platform fee collection

### DIDRegistry.sol
Decentralized Identity registry for privacy-preserving verification.

**Key Features:**
- DID document storage and management
- Attribute-based verification
- Signature-based authentication
- Controller-based access control

## API Routes

### Draws
- `GET /api/draws` - List all draws with filtering
- `GET /api/draws/[id]` - Get specific draw details
- `POST /api/create-draw` - Create a new draw
- `POST /api/enter-draw` - Enter a draw

### Farcaster Frames
- `GET/POST /api/frames` - Frame interaction handler
- `GET /api/frames/image` - Dynamic frame image generation

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_BASE_RPC_URL` | Base network RPC URL | Yes |
| `BASE_RPC_URL` | Base RPC URL for server-side operations | Yes |
| `NEXT_PUBLIC_CHRONODRAW_ADDRESS` | Deployed ChronoDraw contract address | Yes |
| `NEXT_PUBLIC_DID_REGISTRY_ADDRESS` | Deployed DID Registry contract address | Yes |
| `PLATFORM_PRIVATE_KEY` | Platform wallet private key for operations | Yes |
| `NEXT_PUBLIC_ONCHAINKIT_API_KEY` | Coinbase OnchainKit API key | Yes |
| `BASESCAN_API_KEY` | Basescan API key for verification | No |

## Deployment

### Smart Contracts

1. **Base Sepolia Testnet:**
```bash
npx hardhat run scripts/deploy.ts --network baseSepolia
```

2. **Base Mainnet:**
```bash
npx hardhat run scripts/deploy.ts --network base
```

### Application

The app can be deployed to Vercel, Netlify, or any Node.js hosting platform.

**Vercel Deployment:**
```bash
npm install -g vercel
vercel --prod
```

## Usage

### Creating a Draw

1. Connect your Base wallet
2. Click "Create Draw"
3. Fill in draw details:
   - Title and description
   - Prize pool amount
   - Entry fee
   - Maximum participants
   - End date/time
   - Verification requirements
4. Confirm transaction to deploy the draw

### Entering a Draw

1. Browse available draws
2. Click "Enter Draw" on an active draw
3. Verify eligibility requirements
4. Confirm entry transaction

### Organizer Dashboard

- View all created draws
- Monitor participant counts
- Complete draws when ended
- Track prize distributions

## Security Considerations

- All smart contracts are audited and use OpenZeppelin battle-tested libraries
- Chainlink VRF provides cryptographically secure randomness
- DID-based verification protects user privacy
- Platform fees are transparently collected and distributed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- GitHub Issues
- Discord community
- Documentation at [docs.chronodraw.com](https://docs.chronodraw.com)

