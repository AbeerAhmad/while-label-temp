import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { UberOnboardingType } from "@/types/Fees&Tips";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const createUberOrganization = async (payload: UberOnboardingType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  await serverApi.post(`/stores/${String(storeId)}/delivery/uber`, {
    ...payload,
  });
};

const useCreateUberOrganization = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: UberOnboardingType) => {
      return createUberOrganization(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["store"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export default useCreateUberOrganization;
