'use client'

import { useState, useEffect } from 'react'
import {
  connectWallet,
  getAccountAndNetwork,
  readNumber,
  storeNumber,
} from '@/lib/eth'

export default function Home() {
  const [account, setAccount] = useState<string>('')
  const [chainId, setChainId] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(false)
  const [message, setMessage] = useState<string>('')

  const [currentNumber, setCurrentNumber] = useState<string>('?')
  const [inputNumber, setInputNumber] = useState<string>('')

  async function fetchCurrentNumber() {
    try {
      const num = await readNumber()
      setCurrentNumber(num)
    } catch (e: any) {
      console.error(e)
      setMessage(`숫자 읽기 실패: ${e.message}`)
    }
  }

  async function onConnect() {
    setLoading(true)
    setMessage('')
    try {
      const addr = await connectWallet()
      setAccount(addr)
      const { chainId } = await getAccountAndNetwork()
      setChainId(chainId)
      await fetchCurrentNumber()
    } catch (e: any) {
      setMessage(`연결 실패: ${e.message}`)
    } finally {
      setLoading(false)
    }
  }


  async function handleStoreNumber() {
    if (!inputNumber || isNaN(Number(inputNumber))) {
      setMessage('유효한 숫자를 입력하세요.')
      return
    }
    if (chainId !== 11155111) {
      setMessage('Sepolia 네트워크로 연결해주세요.')
      return
    }

    setLoading(true)
    setMessage('트랜잭션을 승인해주세요... (메타마스크 확인)')
    try {
      const hash = await storeNumber(inputNumber)
      setMessage(`트랜잭션 전송됨: ${hash} (처리 대기중...)`)

      setTimeout(() => {
        fetchCurrentNumber()
        setMessage(`저장 성공! 새 숫자: ${inputNumber}`)
        setInputNumber('')
      }, 15000) 

    } catch (e: any) {
      setMessage(`저장 실패: ${e.message}`)
    } finally {
      setLoading(false)
    }
  }

  
  useEffect(() => {
    fetchCurrentNumber()
  }, [])

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Simple Storage DApp</h1>

      
      <section className="mb-6 p-4 border rounded-md">
        <button
          onClick={onConnect}
          disabled={loading}
          className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {account ? `연결됨: ${account.substring(0, 6)}...` : '지갑 연결'}
        </button>
        {account && (
          <div className="mt-2 text-sm">
            네트워크 ID: {chainId} (11155111 = Sepolia)
          </div>
        )}
      </section>

      
      <section className="mb-6 p-4 border rounded-md">
        <h2 className="text-lg font-semibold mb-2">
          블록체인에 저장된 숫자 (Read)
        </h2>
        <div className="text-3xl font-mono">{currentNumber}</div>
        <button
          onClick={fetchCurrentNumber}
          disabled={loading}
          className="mt-2 text-sm text-blue-500 disabled:opacity-50"
        >
          새로고침
        </button>
      </section>

      
      <section className="mb-6 p-4 border rounded-md">
        <h2 className="text-lg font-semibold mb-2">새 숫자 저장하기 (Write)</h2>
        <input
          type="number"
          value={inputNumber}
          onChange={(e) => setInputNumber(e.target.value)}
          className="w-full border rounded-md px-3 py-2"
          placeholder="저장할 숫자 입력"
          disabled={loading}
        />
        <button
          onClick={handleStoreNumber}
          disabled={loading || !account}
          className="mt-3 w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? '저장 중...' : '숫자 저장'}
        </button>
      </section>

      
      {message && (
        <div className="mt-4 p-3 border rounded-md bg-gray-50 text-sm break-all">
          {message}
        </div>
      )}
    </div>
  )
}