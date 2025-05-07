import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import {
  CategoryScheduleType,
  CreateCategoryScheduleType,
} from "@/types/CategorySchedule";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const createCategorySchedule = async (payload: CreateCategoryScheduleType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { category_schedule: CategoryScheduleType } } =
    await serverApi.post(`/stores/${String(storeId)}/category-schedules`, {
      ...payload,
    });
  return data.category_schedule;
};
const editCategorySchedule = async (payload: CreateCategoryScheduleType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { ids, ...restpayload } = payload;
  const { data }: { data: { category_schedule: CategoryScheduleType } } =
    await serverApi.put(`/stores/${String(storeId)}/category-schedules`, {
      ...restpayload,
      category_schedule_ids: ids,
    });
  return data.category_schedule;
};

const deleteCategorySchedule = async (category_schedule_ids: string[]) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  await serverApi.delete(
    `/stores/${String(
      storeId,
    )}/category-schedules/delete?category_schedule_ids=` +
      category_schedule_ids.join("&category_schedule_ids="),
  );
  return category_schedule_ids;
};

export const useCreateCategorySchedule = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: CreateCategoryScheduleType) => {
      return createCategorySchedule(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["category_schedules"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
      toast.success("Schedule successfully created");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
export const useEditCategorySchedule = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: CreateCategoryScheduleType) => {
      return editCategorySchedule(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["category_schedules"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
      toast.success("Schedule successfully created");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
export const useDeleteCategorySchedule = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (category_schedule_ids: string[]) => {
      return deleteCategorySchedule(category_schedule_ids);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["category_schedules"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
      toast.success("Schedule successfully deleted");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
