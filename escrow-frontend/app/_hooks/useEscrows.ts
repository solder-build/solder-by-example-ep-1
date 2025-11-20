"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Address } from "@solana/kit";
import { SERVER_URL } from "../../utils/constants";

export interface Escrow {
  id: number;
  escrowIndex: number;
  status: "ACTIVE" | "COMPLETED" | "REFUNDED";
  maker: Address;
  escrowAddress: Address;
  offeringAmount: bigint;
  offeringMint: Address;
  requestingAmount: bigint;
  requestingMint: Address;
  seed: bigint;
  timestamp: string;
  createdAt: string;
}

interface RawEscrowData {
  id: number;
  escrowIndex: number;
  status: "ACTIVE" | "COMPLETED" | "REFUNDED";
  maker: string;
  escrowAddress: string;
  offeringAmount: string;
  offeringMint: string;
  requestingAmount: string;
  requestingMint: string;
  seed: string;
  timestamp: string;
  createdAt: string;
}

interface UseEscrowsOptions {
  enabled?: boolean;
  refetchInterval?: number;
  onSuccess?: (data: Escrow[]) => void;
  onError?: (error: Error) => void;
}

interface UseEscrowsResult {
  data: Escrow[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  isRefetching: boolean;
}

const getEscrows = async () => {

  // TODO: fetch escrows from the

  const response = await fetch(`${SERVER_URL}/escrows`);
  if (!response.ok) {
    throw new Error(`Failed to fetch escrows: ${response.statusText}`);
  }
  const rawData: RawEscrowData[] = await response.json();

  return rawData.map((escrow) => ({
    id: escrow.id,
    escrowIndex: escrow.escrowIndex,
    status: escrow.status,
    maker: escrow.maker as Address,
    escrowAddress: escrow.escrowAddress as Address,
    offeringAmount: BigInt(escrow.offeringAmount),
    offeringMint: escrow.offeringMint as Address,
    requestingAmount: BigInt(escrow.requestingAmount),
    requestingMint: escrow.requestingMint as Address,
    seed: BigInt(escrow.seed),
    timestamp: escrow.timestamp,
    createdAt: escrow.createdAt,
  }));
}

/**
 * Custom hook similar to React Query's useQuery for fetching escrows
 * @param options Configuration options for the query
 * @returns Query state and refetch function
 */
export function useEscrows(options: UseEscrowsOptions = {}): UseEscrowsResult {
  const { 
    enabled = true, 
    refetchInterval, 
    onSuccess, 
    onError 
  } = options;

  const [data, setData] = useState<Escrow[] | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefetching, setIsRefetching] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const isMountedRef = useRef(true);
  const refetchIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchEscrows = useCallback(async (isRefetch = false) => {
    if (!enabled) return;

    try {
      if (isRefetch) {
        setIsRefetching(true);
      } else {
        setIsLoading(true);
      }
      setIsError(false);
      setError(null);

      
      // Transform the data to ensure BigInt values are properly handled and types are correct
      const transformedData: Escrow[] = await getEscrows();

      if (isMountedRef.current) {
        setData(transformedData);
        setIsError(false);
        setError(null);
        
        if (onSuccess) {
          onSuccess(transformedData);
        }
      }
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      
      if (isMountedRef.current) {
        setIsError(true);
        setError(errorObj);
        
        if (onError) {
          onError(errorObj);
        }
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
        setIsRefetching(false);
      }
    }
  }, [enabled, onSuccess, onError]);

  const refetch = useCallback(async () => {
    await fetchEscrows(true);
  }, [fetchEscrows]);

  // Initial fetch
  useEffect(() => {
    if (enabled) {
      fetchEscrows(false);
    }
  }, [enabled, fetchEscrows]);

  // Setup refetch interval
  useEffect(() => {
    if (enabled && refetchInterval && refetchInterval > 0) {
      refetchIntervalRef.current = setInterval(() => {
        fetchEscrows(true);
      }, refetchInterval);
    }

    return () => {
      if (refetchIntervalRef.current) {
        clearInterval(refetchIntervalRef.current);
      }
    };
  }, [enabled, refetchInterval, fetchEscrows]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (refetchIntervalRef.current) {
        clearInterval(refetchIntervalRef.current);
      }
    };
  }, []);

  return {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  };
}

