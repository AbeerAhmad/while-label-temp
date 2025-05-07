import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { CategoryPreparationTimeType } from "@/types/PreparationTime";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const createCategoryPrepTime = async (
  payload: CategoryPreparationTimeType[],
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  await serverApi.post(
    `/stores/${String(storeId)}/categories/preptimes`,
    payload,
  );
};

const deleteCategoryPrepTime = async (prepTimeId: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  await serverApi.delete(
    `/stores/${String(storeId)}/categories/preptimes/${String(prepTimeId)}`,
  );
};

export const useCreateCategoryPrepTime = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: CategoryPreparationTimeType[]) => {
      return createCategoryPrepTime(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["category_prepTimes"] });
      toast.success("Prep time added");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeleteCategoryPrepTime = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (prepTimeId: string) => {
      return deleteCategoryPrepTime(prepTimeId);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["category_prepTimes"] });
      toast.success("Prep time deleted");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
