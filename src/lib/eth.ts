import { BrowserProvider, Contract, Eip1193Provider, JsonRpcSigner } from 'ethers'
import { contractAddress, contractAbi } from '@/lib/constants'

export function getInjectedProvider(): Eip1193Provider | null {
  if (typeof window === 'undefined' || !window.ethereum) return null
  return window.ethereum as Eip1193Provider
}

export function getBrowserProvider(): BrowserProvider {
  const injected = getInjectedProvider()
  if (!injected) throw new Error('지갑이 설치되지 않았습니다.')
  return new BrowserProvider(injected)
}

export async function getSigner(): Promise<JsonRpcSigner> {
  const provider = getBrowserProvider()
  return await provider.getSigner()
}

export async function getContract(withSigner = false): Promise<Contract> {
  const provider = getBrowserProvider()
  if (withSigner) {
    const signer = await getSigner()
    return new Contract(contractAddress, contractAbi, signer)
  }
  return new Contract(contractAddress, contractAbi, provider)
}

export async function connectWallet(): Promise<string> {
  const provider = getBrowserProvider()
  const accounts = (await provider.send('eth_requestAccounts', [])) as string[]
  return accounts[0]
}

export async function getAccountAndNetwork(): Promise<{
  account: string
  chainId: number
}> {
  const provider = getBrowserProvider()
  const signer = await getSigner()
  const account = await signer.getAddress()
  const chainId = Number((await provider.getNetwork()).chainId)
  return { account, chainId }
}

export async function readNumber(): Promise<string> {
  const contract = await getContract(false) 
  const currentNumber = (await contract.retrieve()) as bigint
  return currentNumber.toString()
}

export async function storeNumber(newNumber: string): Promise<string> {
  const contract = await getContract(true) 
  const tx = await contract.store(newNumber)
  const receipt = await tx.wait()
  return receipt?.hash ?? tx.hash
}