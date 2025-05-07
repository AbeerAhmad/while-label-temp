import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Store } from "@/types";
import { getErrorMessage } from "@/utils";

const updateStore = async <T>(payload: T, store_id: string) => {
  const { data }: { data: { store: Store } } = await serverApi.put(
    `/admin/stores/${store_id}/`,
    {
      ...payload,
    },
  );
  return data.store;
};

const deployStoreApp = async <T>(payload: T, store_id: string) => {
  const { data }: { data: { store: Store } } = await serverApi.post(
    `/admin/stores/${store_id}/app-deploy`,
    {
      ...payload,
    },
  );
  return data.store;
};

const deployMultipleStoreApps = async <T>(payload: T) => {
  const { data }: { data: { store: Store } } = await serverApi.post(
    `/admin/stores/app-deploy`,
    {
      ...payload,
    },
  );
  return data.store;
};

export const useDeployStoreApp = <T>(store_id: string) => {
  const toast = useToast();

  return useMutation<unknown, unknown, T>({
    mutationFn: (payload: T) => deployStoreApp(payload, store_id),
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeployMultipleStoreApp = <T>() => {
  const toast = useToast();

  return useMutation<unknown, unknown, T>({
    mutationFn: deployMultipleStoreApps,
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useAdminUpdateStore = <T>(store_id: string) => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation<Store, unknown, T>({
    mutationFn: (payload: T) => updateStore(payload, store_id),
    onSuccess: async (data: Store) => {
      await queryClient.setQueryData(
        ["admin_active_store", data?.store_id],
        data,
      );
      await queryClient.setQueryData(
        ["admin_stores", {}],
        (old_stores: Store[]) => {
          const storeIndex =
            old_stores?.findIndex((s) => s.store_id === data?.store_id) ?? -1;

          if (storeIndex >= 0) {
            old_stores?.splice(storeIndex, 1, data);
            localStorage.setItem(
              sessionConfig.stores,
              JSON.stringify(old_stores),
            );
          }
          return old_stores;
        },
      );
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};
