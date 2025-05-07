import { useMutation, useQueryClient } from "@tanstack/react-query";
import serverApi from "@/lib/apiInstances/serverApi";

import { getErrorMessage, getFromLocalStorage } from "@/utils";
import useToast from "@/hooks/v2/useToast";
import { AiValues } from "@/types/Aimodal";

type MessageResponse = {
  id: string;
  type: string;
  role: string;
  model: string;
  content: {
    type: string;
    text: string;
  }[];
  stop_reason: string;
  stop_sequence: null;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
};
const getAiData = async (payload: AiValues) => {
  const {
    data,
  }: {
    data: MessageResponse;
  } = await serverApi.post(`/ai/generateAi`, payload);
  return data;
};

const useGetAi = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async (payload: AiValues) => {
      try {
        return await getAiData(payload);
      } catch (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({});
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export default useGetAi;
