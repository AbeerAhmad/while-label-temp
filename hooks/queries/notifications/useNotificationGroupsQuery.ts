import { keepPreviousData, useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { CustomerGroupsType } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getCustomerGroups = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data: { groups },
  }: { data: { groups: CustomerGroupsType[] } } = await serverApi.get(
    `/stores/${String(storeId)}/customers/groups`,
    {},
  );
  return groups;
};

const useGetNotificationGroups = () => {
  return useQuery({
    queryKey: ["notifications_customer_groups"],
    queryFn: () => {
      return getCustomerGroups();
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

export default useGetNotificationGroups;
