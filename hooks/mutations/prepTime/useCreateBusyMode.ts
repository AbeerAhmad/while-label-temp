import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type createBusyModeType = {
  prep_time_in_minutes: number;
  location_ids: string[];
};

const createBusyMode = async (payload: createBusyModeType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  await serverApi.post(
    `/stores/${String(storeId)}/preparation-times/busy-mode`,
    {
      ...payload,
    },
  );
};

const useCreateBusyMode = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: createBusyModeType) => {
      return createBusyMode(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["prepTimes"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export default useCreateBusyMode;
