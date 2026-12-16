import { api } from "@/api/config";
import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";

export function useGetApi<TData>(
  queryKey: unknown[],
  url: string,
  options?: Omit<UseQueryOptions<TData>, "queryKey" | "queryFn">,
) {
  return useQuery<TData>({
    queryKey,
    queryFn: async () => {
      const { data } = await api.get<TData>(url);
      return data;
    },
    ...options,
  });
}

export function usePostApi<TData, TVariables = unknown>(
  url: string,
  options?: UseMutationOptions<TData, AxiosError, TVariables>,
) {
  return useMutation<TData, AxiosError, TVariables>({
    mutationFn: async (payload) => {
      const { data } = await api.post<TData>(url, payload);
      return data;
    },
    ...options,
  });
}

export function usePatchApi<TData, TVariables = unknown>(
  url: string,
  options?: UseMutationOptions<TData, AxiosError, TVariables>,
) {
  return useMutation<TData, AxiosError, TVariables>({
    mutationFn: async (payload) => {
      const { data } = await api.patch<TData>(url, payload);
      return data;
    },
    ...options,
  });
}

export function useDeleteApi<TData = unknown>(
  url: string,
  options?: UseMutationOptions<TData, AxiosError, void>,
) {
  return useMutation<TData, AxiosError, void>({
    mutationFn: async () => {
      const { data } = await api.delete<TData>(url);
      return data;
    },
    ...options,
  });
}
