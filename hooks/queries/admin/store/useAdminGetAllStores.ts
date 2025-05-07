import { keepPreviousData, useQuery } from "@tanstack/react-query";

import serverApi from "@/lib/apiInstances/serverApi";
import { Store } from "@/types";

type StoreQueryParams = {
  q?: string;
  active?: boolean;
  minify?: boolean;
};

type StoreQueryOptions = {
  nameFilter?: string;
  isActiveOnly?: boolean;
  minify?: boolean;
};

type StoreResponse = {
  stores: Store[];
  total_stores: number;
};

const getAllStores = async (
  options: StoreQueryOptions = {},
): Promise<StoreResponse> => {
  const { nameFilter, isActiveOnly, minify } = options;

  const params: StoreQueryParams = { minify: !!minify };

  if (nameFilter) {
    params.q = nameFilter;
  }
  if (isActiveOnly) {
    params.active = isActiveOnly;
  }

  const { data } = await serverApi.get<StoreResponse>(`/admin/stores`, {
    params,
  });
  return data;
};

export const useGetAllStores = (options: StoreQueryOptions = {}) => {
  return useQuery({
    queryKey: ["admin_stores", options],
    queryFn: () => {
      return getAllStores(options);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
