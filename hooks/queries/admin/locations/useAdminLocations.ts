import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location } from "@/types";

const getLocations = async (
  filter: string,
  storeId: string | undefined,
  orderBy: string,
  sortBy: string,
  offset_value = 0,
) => {
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset_value,
    order_by: orderBy,
    sort_by: sortBy,
  };

  if (filter) {
    params.q = filter;
  }

  const { data }: { data: { locations: Location[]; total: number } } =
    await serverApi.get(`/stores/${String(storeId)}/locations`, {
      params,
    });
  return data;
};

const useGetAdminLocations = (
  filter = "",
  storeId: string | undefined,
  orderBy = "desc",
  sortBy = "active",
  page?: number,
) => {
  return useQuery({
    queryKey: ["locations", storeId, { filter, orderBy, sortBy, page }],
    queryFn: () => {
      return getLocations(filter, storeId, orderBy, sortBy, page);
    },
    enabled: !!storeId,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, //5 minutes
  });
};

export default useGetAdminLocations;
