import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { LOGS_LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { LogsType } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getSyncLogs = async (type: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const params: { [key: string]: any } = {
    limit: LOGS_LIMIT,
    offset: 0,
  };
  params.type = type;

  const { data }: { data: LogsType } = await serverApi.get(
    `/stores/${String(storeId)}/logs`,
    {
      params,
    },
  );
  return data;
};

export const useGetSyncLogs = (type: string) => {
  return useQuery({
    queryKey: ["sync_logs", type],
    queryFn: () => getSyncLogs(type),
    placeholderData: keepPreviousData,
    staleTime: 60 * 10000, // 10mins
  });
};
