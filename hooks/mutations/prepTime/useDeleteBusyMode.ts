import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { BusyModeType, PreparationTimeType } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const deleteBusyMode = async (locationId: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  await serverApi.delete(
    `/stores/${String(storeId)}/preparation-times/${locationId}/busy-mode`,
  );
  return locationId;
};

const useDeleteBusyMode = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (locationId: string) => {
      return deleteBusyMode(locationId);
    },
    onSuccess: (locationId: string) => {
      queryClient.setQueryData(
        ["prepTimes"],
        (old: {
          busy_prep_times: BusyModeType[];
          preparation_times: PreparationTimeType[];
          total_busy_prep_times: number;
          total_preparation_times: number;
        }) => {
          const newBusyModeData = old.busy_prep_times.filter(
            (data) => data.location_id !== locationId,
          );
          return {
            ...old,
            busy_prep_times: newBusyModeData,
            total_busy_prep_times: newBusyModeData.length,
          };
        },
      );
      toast.success("Busy time deleted");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export default useDeleteBusyMode;
