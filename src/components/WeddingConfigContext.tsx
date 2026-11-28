'use client';

import React, { createContext, useContext } from 'react';
import { wedding, type WeddingConfig } from '@/config/wedding';

interface WeddingContextValue {
  config: WeddingConfig;
  photoVersion: string;
}

const WeddingConfigContext = createContext<WeddingContextValue>({
  config: wedding,
  photoVersion: '0',
});

export function WeddingConfigProvider({
  config,
  photoVersion = '0',
  children,
}: {
  config: WeddingConfig;
  photoVersion?: string;
  children: React.ReactNode;
}) {
  return (
    <WeddingConfigContext.Provider value={{ config, photoVersion }}>
      {children}
    </WeddingConfigContext.Provider>
  );
}

export function useWeddingConfig(): WeddingConfig {
  return useContext(WeddingConfigContext).config;
}

export function useCouplePhotoUrl(): string {
  const { photoVersion } = useContext(WeddingConfigContext);
  return `/api/couple-photo?v=${encodeURIComponent(photoVersion)}`;
}
