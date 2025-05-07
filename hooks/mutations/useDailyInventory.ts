import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type DailyInventory = {
  product_ids: string[];
  location_ids?: string[];
  all_locations?: boolean;
};

const create = async (payload: DailyInventory, store_id: string) => {
  const {
    data,
  }: {
    data: boolean;
  } = await serverApi.post(`/stores/${store_id}/daily-inventory`, {
    ...payload,
  });
  return data;
};

const deleteDailyInventory = async (
  product_ids: string[],
  store_id: string,
  location_ids?: string[],
) => {
  await serverApi.delete(`/stores/${store_id}/daily-inventory`, {
    params: { product_ids, ...(location_ids?.length && { location_ids }) },
  });
  return true;
};

export const useCreateDailyInventory = () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const queryClient = useQueryClient();

  const toast = useToast();

  return useMutation({
    mutationFn: (payload: DailyInventory) => {
      return create(payload, String(storeId));
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Selected products successfully marked out-of-stock.");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeleteDailyInventory = () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const queryClient = useQueryClient();

  const toast = useToast();

  return useMutation({
    mutationFn: ({
      product_ids,
      location_ids,
    }: {
      product_ids: string[];
      location_ids?: string[];
    }) => {
      return deleteDailyInventory(product_ids, String(storeId), location_ids);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(
        "Daily inventory successfully removed for selected products",
      );
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
