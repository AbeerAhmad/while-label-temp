import { keepPreviousData, useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getAllMerchants = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: {
      users: User[];
    };
  } = await serverApi.get(`/stores/${String(storeId)}/merchants`);
  return data.users;
};

export const useGetAllMerchants = () => {
  return useQuery({
    queryKey: ["user_management"],
    queryFn: getAllMerchants,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000, // 5mins
  });
};
