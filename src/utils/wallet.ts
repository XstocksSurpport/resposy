import { BrowserProvider, Contract, formatUnits, parseUnits } from 'ethers'
import {
  ARBITRUM_CHAIN_ID,
  ARBITRUM_USDC,
  ERC20_ABI,
  EVM_CHAINS,
  PAYMENT_ADDRESS,
} from '../constants'

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void
      isMetaMask?: boolean
    }
  }
}

export type WalletState = {
  address: string
  chainId: number
  chainName: string
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function getChainName(chainId: number): string {
  return EVM_CHAINS.find((c) => c.chainId === chainId)?.name ?? `Chain ${chainId}`
}

export async function connectWallet(): Promise<WalletState> {
  if (!window.ethereum) {
    throw new Error('未检测到 EVM 钱包，请安装 MetaMask 或其他兼容钱包')
  }

  const provider = new BrowserProvider(window.ethereum)
  await provider.send('eth_requestAccounts', [])
  const network = await provider.getNetwork()
  const signer = await provider.getSigner()
  const address = await signer.getAddress()
  const chainId = Number(network.chainId)

  return {
    address,
    chainId,
    chainName: getChainName(chainId),
  }
}

export async function switchChain(chainId: number): Promise<void> {
  if (!window.ethereum) throw new Error('未检测到钱包')

  const chain = EVM_CHAINS.find((c) => c.chainId === chainId)
  if (!chain) throw new Error('不支持的链')

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chain.hex }],
    })
  } catch (err: unknown) {
    const error = err as { code?: number }
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: chain.hex,
            chainName: chain.name,
            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            rpcUrls: [chain.rpc],
          },
        ],
      })
    } else {
      throw err
    }
  }
}

export async function getUsdcBalance(address: string): Promise<string> {
  if (!window.ethereum) return '0'

  const provider = new BrowserProvider(window.ethereum)
  const network = await provider.getNetwork()
  if (Number(network.chainId) !== ARBITRUM_CHAIN_ID) return '0'

  const usdc = new Contract(ARBITRUM_USDC, ERC20_ABI, provider)
  const balance = await usdc.balanceOf(address)
  const decimals = await usdc.decimals()
  return formatUnits(balance, decimals)
}

export async function payWithUsdc(amount: string): Promise<string> {
  if (!window.ethereum) throw new Error('未检测到钱包')

  await switchChain(ARBITRUM_CHAIN_ID)

  const provider = new BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()
  const usdc = new Contract(ARBITRUM_USDC, ERC20_ABI, signer)
  const decimals = await usdc.decimals()
  const parsed = parseUnits(amount, decimals)

  const balance = await usdc.balanceOf(await signer.getAddress())
  if (balance < parsed) {
    throw new Error('Arbitrum USDC 余额不足')
  }

  const tx = await usdc.transfer(PAYMENT_ADDRESS, parsed)
  const receipt = await tx.wait()
  return receipt.hash as string
}

export function listenWalletChanges(
  onAccountsChanged: (accounts: string[]) => void,
  onChainChanged: () => void,
): () => void {
  if (!window.ethereum) return () => {}

  const handleAccounts = (...args: unknown[]) => {
    onAccountsChanged(args[0] as string[])
  }
  const handleChain = () => onChainChanged()

  window.ethereum.on('accountsChanged', handleAccounts)
  window.ethereum.on('chainChanged', handleChain)

  return () => {
    window.ethereum?.removeListener('accountsChanged', handleAccounts)
    window.ethereum?.removeListener('chainChanged', handleChain)
  }
}
