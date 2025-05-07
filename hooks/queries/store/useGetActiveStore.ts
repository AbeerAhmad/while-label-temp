import { useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { Store } from "@/types";
import { getFromLocalStorage, setSentryStore } from "@/utils";

const getActiveStore = async (storeId: string) => {
  const { data }: { data: { store: Store } } = await serverApi.get(
    `/stores/${String(storeId)}`,
    {},
  );
  setSentryStore(data.store);
  return data.store;
};

const useGetActiveStore = (store_id: string | null = null) => {
  const storeId =
    store_id ?? getFromLocalStorage<string>(sessionConfig.activeStore);

  return useQuery({
    queryKey: ["store", storeId],
    queryFn: () => {
      return getActiveStore(String(storeId));
    },
    enabled: !!storeId,
    staleTime: 60 * 5000,
  });
};

export default useGetActiveStore;
