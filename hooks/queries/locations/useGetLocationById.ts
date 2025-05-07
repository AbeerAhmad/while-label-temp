import { keepPreviousData, useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getLocationById = async (locationId: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: { location: Location } } = await serverApi.get(
    `/stores/${storeId as string}/locations/${String(locationId)}`,
  );

  return data.location;
};

const useGetLocationById = (locationId: string) => {
  return useQuery({
    queryKey: ["locations_by_id", locationId],
    queryFn: () => {
      return getLocationById(locationId);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, //5 minutes
  });
};

export default useGetLocationById;
