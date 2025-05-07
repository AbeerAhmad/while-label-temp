import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";

import { LIMIT } from "@/config/constants";
import serverApi from "@/lib/apiInstances/serverApi";
import { Customer } from "@/types";

const getCustomers = async (filter: string, offset_value = 0, storeId = "") => {
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset_value,
  };

  if (filter) {
    params.q = filter;
  }
  const { data }: { data: { customers: Customer[]; total_customers: number } } =
    await serverApi.get(`/stores/${String(storeId)}/customers`, {
      params,
    });
  return data;
};

export const useGetAdminCustomers = (filter: string, page?: number) => {
  const router = useRouter();
  const storeId = router.query.store_id as string;
  return useQuery({
    queryKey: ["admin_customers", storeId, page, { filter }],
    queryFn: () => {
      return getCustomers(filter, page, storeId);
    },
    enabled: !!router.query.store_id,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
