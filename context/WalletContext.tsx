import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { getStorage, setStorage, appendToList } from '@/lib/storage';
import type { WalletTransaction } from '@/types';

interface WalletContextType {
  balance: number;
  creditCoins: (amount: number, description?: string) => void;
  deductCoins: (amount: number, description?: string) => boolean;
}

const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(() => parseFloat(localStorage.getItem('fdoro_dorocoins') || '127'));

  const creditCoins = useCallback((amount: number, description?: string) => {
    setBalance(prev => {
      const next = prev + amount;
      localStorage.setItem('fdoro_dorocoins', next.toString());
      const tx: WalletTransaction = {
        id: `wt_${Date.now()}`,
        type: 'credit',
        amount,
        description: description || 'DoroCoins credited',
        balance: next,
        createdAt: new Date().toISOString(),
      };
      appendToList('wallet_transactions', tx);
      return next;
    });
  }, []);

  const deductCoins = useCallback((amount: number, description?: string): boolean => {
    let success = false;
    setBalance(prev => {
      if (prev < amount) return prev;
      const next = prev - amount;
      localStorage.setItem('fdoro_dorocoins', next.toString());
      const tx: WalletTransaction = {
        id: `wt_${Date.now()}`,
        type: 'debit',
        amount,
        description: description || 'DoroCoins spent',
        balance: next,
        createdAt: new Date().toISOString(),
      };
      appendToList('wallet_transactions', tx);
      success = true;
      return next;
    });
    return success;
  }, []);

  return (
    <WalletContext.Provider value={{ balance, creditCoins, deductCoins }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}
