import { useMutation } from "@tanstack/react-query";

import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";

const signup = async (payload: { email: string; password: string }) => {
  const { data }: { data: User & { token: string } } = await serverApi.post(
    "/auth/signup",
    payload,
  );
  return data;
};

export const useSignup = () => {
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      signup(payload),
  });
};
