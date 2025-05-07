import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { ReferralsType } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getReferrals = async (offset = 0, order_by: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset,
    order_by: order_by,
    sort_by: "created_at",
  };

  const {
    data,
  }: { data: { referrals: ReferralsType[]; total_referrals: number } } =
    await serverApi.get(`/stores/${String(storeId)}/referrals`, {
      params,
    });
  return data;
};

const useGetReferrals = (
  order_by: string,
  offset?: number,
  enabled = false,
) => {
  return useQuery({
    enabled,
    queryKey: ["referrals", offset, { order_by }],
    queryFn: () => {
      return getReferrals(offset, order_by);
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export default useGetReferrals;
