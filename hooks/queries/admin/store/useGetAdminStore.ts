import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";

import serverApi from "@/lib/apiInstances/serverApi";
import { Store } from "@/types";

const getStore = async (storeId: string) => {
  const { data }: { data: { store: Store } } = await serverApi.get(
    `admin/stores/${String(storeId)}`,
    {},
  );
  return data.store;
};

const useGetAdminStore = (store_id: string | null = null) => {
  const router = useRouter();
  const storeId = store_id ?? (router.query.store_id as string);

  return useQuery({
    queryKey: ["admin_active_store", storeId],
    queryFn: () => {
      return getStore(storeId);
    },
    enabled: !!storeId,
    staleTime: 60 * 5000,
  });
};

export default useGetAdminStore;
