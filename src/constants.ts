export const SITE_NAME = 'resposy'

export const PAYMENT_ADDRESS = '0x0fd0a54dA651d3e9F720675F64659916551a1116'

export const ARBITRUM_CHAIN_ID = 42161

export const ARBITRUM_USDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831'

export const TRADER_UNIQUE_CODE = '9C2CB3B2306B28EA'

export const TRADER_DISPLAY_NAME = '平凡无奇的交易员'

export const TRADER_ALIAS = '黑天鹅'

/** OKX 带单页展示的分润比例，公开 API 不返回此字段 */
export const TRADER_PROFIT_SHARE = 10

export const OKX_INST_TYPE = 'SWAP'

/** OKX public-stats / public-pnl: 1=7d, 2=30d, 3=90d, 4=全部 */
export const OKX_PERIOD_90D = '3'
export const OKX_PERIOD_ALL = '4'

/** 本站跟单最低金额 (USDC) */
export const MIN_COPY_AMOUNT = 100

/** 跟单倍数选项（整数倍） */
export const COPY_MULTIPLIER_OPTIONS = [1, 3, 5, 10, 20, 50, 75, 100] as const

export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
] as const

export const EVM_CHAINS = [
  { chainId: 1, name: 'Ethereum', hex: '0x1', rpc: 'https://eth.llamarpc.com' },
  { chainId: 42161, name: 'Arbitrum', hex: '0xa4b1', rpc: 'https://arb1.arbitrum.io/rpc' },
  { chainId: 10, name: 'Optimism', hex: '0xa', rpc: 'https://mainnet.optimism.io' },
  { chainId: 8453, name: 'Base', hex: '0x2105', rpc: 'https://mainnet.base.org' },
  { chainId: 137, name: 'Polygon', hex: '0x89', rpc: 'https://polygon-rpc.com' },
  { chainId: 56, name: 'BNB Chain', hex: '0x38', rpc: 'https://bsc-dataseed.binance.org' },
  { chainId: 43114, name: 'Avalanche', hex: '0xa86a', rpc: 'https://api.avax.network/ext/bc/C/rpc' },
  { chainId: 250, name: 'Fantom', hex: '0xfa', rpc: 'https://rpc.ftm.tools' },
  { chainId: 324, name: 'zkSync Era', hex: '0x144', rpc: 'https://mainnet.era.zksync.io' },
  { chainId: 59144, name: 'Linea', hex: '0xe708', rpc: 'https://rpc.linea.build' },
  { chainId: 534352, name: 'Scroll', hex: '0x82750', rpc: 'https://rpc.scroll.io' },
  { chainId: 81457, name: 'Blast', hex: '0x13e31', rpc: 'https://rpc.blast.io' },
  { chainId: 1101, name: 'Polygon zkEVM', hex: '0x44d', rpc: 'https://zkevm-rpc.com' },
  { chainId: 42220, name: 'Celo', hex: '0xa4ec', rpc: 'https://forno.celo.org' },
  { chainId: 100, name: 'Gnosis', hex: '0x64', rpc: 'https://rpc.gnosischain.com' },
  { chainId: 1284, name: 'Moonbeam', hex: '0x504', rpc: 'https://rpc.api.moonbeam.network' },
  { chainId: 1285, name: 'Moonriver', hex: '0x505', rpc: 'https://rpc.api.moonriver.moonbeam.network' },
  { chainId: 7777777, name: 'Zora', hex: '0x76adf1', rpc: 'https://rpc.zora.energy' },
  { chainId: 169, name: 'Manta Pacific', hex: '0xa9', rpc: 'https://pacific-rpc.manta.network/http' },
  { chainId: 204, name: 'opBNB', hex: '0xcc', rpc: 'https://opbnb-mainnet-rpc.bnbchain.org' },
] as const
