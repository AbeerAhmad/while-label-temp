import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { SubscriptionPlan } from "@/types/SubscriptionPlan";
import { getFromLocalStorage } from "@/utils";

const getAllSubscriptionPlans = async (offset = 0, statusFilter: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset,
    sort_by: "active",
    order_by: "desc",
  };

  if (statusFilter === "active") {
    params.active = true;
  }

  if (statusFilter === "deactivated") {
    params.active = false;
  }

  const {
    data,
  }: { data: { subscription_plans: SubscriptionPlan[]; total: number } } =
    await serverApi.get(`/stores/${storeId as string}/subscription-plans`, {
      params,
    });

  return data;
};

export const useGetAllSubscriptionPlans = (
  offset: number,
  statusFilter: string,
) => {
  return useQuery({
    queryKey: ["subscription_plans", offset, statusFilter],
    queryFn: () => getAllSubscriptionPlans(offset, statusFilter),
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};
