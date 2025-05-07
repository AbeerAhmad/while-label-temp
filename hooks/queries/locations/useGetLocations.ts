import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getLocations = async (
  filter: string,
  externalLocationIds: string[],
  orderBy: string,
  sortBy: string,
  offset_value = 0,
  limit: number,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit,
    external_location_ids: externalLocationIds,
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

const useGetLocations = (
  filter = "",
  externalLocationIds: string[] = [],
  orderBy = "desc",
  sortBy = "active",
  page?: number,
  limit = LIMIT,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  return useQuery({
    queryKey: [
      "locations",
      page,
      { filter, externalLocationIds, orderBy, sortBy, limit },
    ],
    queryFn: () => {
      return getLocations(
        filter,
        externalLocationIds,
        orderBy,
        sortBy,
        page,
        limit,
      );
    },
    enabled: !!storeId,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, //5 minutes
  });
};

export default useGetLocations;
