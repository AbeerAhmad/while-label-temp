import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Category } from "@/types/Category";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type UpdatePayload = {
  category_id: string;
};
type CategoryOder = {
  category_id: string;
  ui_order: number;
};
type PartialCategoryUpdate = UpdatePayload & Partial<Category>;
const updateCategory = async (payload: PartialCategoryUpdate) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { category_id, ...payloadData } = payload;
  const { data }: { data: { category: Category } } = await serverApi.put(
    `/stores/${String(storeId)}/categories/${String(category_id)}`,
    {
      ...payloadData,
    },
  );
  return data;
};
const updateCategoryOrder = async (payload: UpdatePayload[]) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { categories: Category[] } } = await serverApi.put(
    `/stores/${String(storeId)}/categories/ui-order`,
    payload,
  );
  return data;
};
const deleteCategory = async (category_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { category: Category } } = await serverApi.delete(
    `/stores/${String(storeId)}/categories/${String(category_id)}`,
  );
  return data;
};

const createCategory = async (payload: Partial<Category>) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  await serverApi.post(`/stores/${String(storeId)}/categories`, payload);
};

const useCreateCategory = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: Partial<Category>) => {
      return createCategory(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: PartialCategoryUpdate) => {
      return updateCategory(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (category_id: string) => {
      return deleteCategory(category_id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["category_schedules"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

const useUpdateCategoryOrder = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: CategoryOder[]) => {
      return updateCategoryOrder(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export {
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
  useUpdateCategoryOrder,
};
