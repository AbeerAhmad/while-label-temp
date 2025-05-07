import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Store } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const updateStore = async <T>(payload: T) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const { data }: { data: { store: Store } } = await serverApi.put(
    `/stores/${String(storeId)}/`,
    {
      ...payload,
    },
  );
  localStorage.setItem(sessionConfig.store, JSON.stringify(data?.store));
  return data.store;
};

const useUpdateStore = <T>() => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<Store, unknown, T>({
    mutationFn: updateStore,
    onSuccess: async (data: Store) => {
      await queryClient.setQueryData(["store", data?.store_id], data);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export default useUpdateStore;
