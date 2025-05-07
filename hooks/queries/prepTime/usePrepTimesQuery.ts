import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { BusyModeType, PreparationTimeType } from "@/types";
import { CategoryPreparationTimeType } from "@/types/PreparationTime";
import { getFromLocalStorage } from "@/utils";

const getPrepTimes = async (offset_value = 0) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LIMIT,
    offset: offset_value,
  };

  const {
    data,
  }: {
    data: {
      busy_prep_times: BusyModeType[];
      preparation_times: PreparationTimeType[];
      total_busy_prep_times: number;
      total_preparation_times: number;
    };
  } = await serverApi.get(`/stores/${String(storeId)}/preparation-times`, {
    params,
  });
  return data;
};

const getCategoryPrepTimes = async () => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {};

  const {
    data,
  }: {
    data: {
      preptimes: CategoryPreparationTimeType[];
    };
  } = await serverApi.get(`/stores/${String(storeId)}/categories/preptimes`, {
    params,
  });
  return data.preptimes;
};

const useGetPrepTimes = () => {
  return useQuery({
    queryKey: ["prepTimes"],
    queryFn: () => {
      return getPrepTimes();
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};

const useGetCategoryPrepTimes = () => {
  return useQuery({
    queryKey: ["category_prepTimes"],
    queryFn: () => {
      return getCategoryPrepTimes();
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 5000,
  });
};
export { useGetCategoryPrepTimes, useGetPrepTimes };
