import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Product } from '../data/catalog';
import { getAccessToken } from '../lib/apiClient';
import {
  addFavorite as addFavoriteRequest,
  getFavorites,
  removeFavorite as removeFavoriteRequest
} from '../lib/favoriteApi';
import { useAuth } from './AuthContext';

type FavoritesContextType = {
  favorites: string[];
  favoriteProducts: Product[];
  loading: boolean;
  error: string | null;
  toggleFavorite: (id: string) => Promise<void>;
  addFavorite: (id: string) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  refreshFavorites: () => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const favorites = favoriteProducts.map((product) => product.id);

  const refreshFavorites = useCallback(async () => {
    if (!getAccessToken()) {
      setFavoriteProducts([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await getFavorites();
      setFavoriteProducts(result.items);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Không thể tải yêu thích.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      setFavoriteProducts([]);
      setError(null);
      return;
    }
    void refreshFavorites();
  }, [isAuthenticated, isAuthLoading, refreshFavorites]);

  const addFavorite = async (id: string) => {
    await addFavoriteRequest(id);
    await refreshFavorites();
  };
  const removeFavorite = async (id: string) => {
    await removeFavoriteRequest(id);
    setFavoriteProducts((current) => current.filter((item) => item.id !== id));
  };
  const toggleFavorite = async (id: string) => {
    if (favorites.includes(id)) {
      await removeFavorite(id);
    } else {
      await addFavorite(id);
    }
  };
  const isFavorite = (id: string) => favorites.includes(id);

  return (
    <FavoritesContext.Provider value={{
      favorites,
      favoriteProducts,
      loading,
      error,
      toggleFavorite,
      addFavorite,
      removeFavorite,
      isFavorite,
      refreshFavorites
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}

export default FavoritesContext;
