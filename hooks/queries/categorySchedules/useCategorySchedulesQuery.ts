import { keepPreviousData, useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { CategoryScheduleType } from "@/types/CategorySchedule";
import { getFromLocalStorage } from "@/utils";

const getAllCategorySchedules = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: {
      category_schedules: CategoryScheduleType[];
    };
  } = await serverApi.get(`/stores/${String(storeId)}/category-schedules`);

  return data.category_schedules;
};

export const useGetAllCategorySchedules = () => {
  return useQuery({
    queryKey: ["category_schedules"],
    queryFn: getAllCategorySchedules,
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
