import { useMutation } from "@tanstack/react-query";

import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getErrorMessage } from "@/utils";

type RequestPayload = { token: string; is_admin?: boolean };
const googleSignup = async (payload: RequestPayload) => {
  const { data }: { data: User & { token: string } } = await serverApi.post(
    "/auth/google-signup",
    payload,
  );
  return data;
};

export const useGoogleSignup = () => {
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: RequestPayload) => googleSignup(payload),
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};
