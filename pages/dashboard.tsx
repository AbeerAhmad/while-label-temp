import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import React, { FC, useCallback, useEffect } from "react";

import Spinner from "@/components/v2/Spinner";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import sessionConfig from "../config/session";
import serverApi from "../lib/apiInstances/serverApi";

const Dashboard: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isLoading } = useGetActiveStore();

  const fetchStore = useCallback(async () => {
    if (router.query?.store_id) {
      const { data } = await serverApi.get(
        `/stores/${String(router.query?.store_id)}`,
      );
      localStorage.setItem(sessionConfig.store, JSON.stringify(data?.store));
      localStorage.setItem(
        sessionConfig.activeStore,
        String(data?.store.store_id),
      );
      queryClient.setQueryData(["store", data?.store?.store_id], data?.store);
      await router.replace("/dashboard/home");
    } else {
      await router.replace("/dashboard/home");
    }
  }, [router.query]);

  useEffect(() => {
    if (!isLoading || router.query?.store_id) {
      void fetchStore();
    }
  }, [router.query, isLoading]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center">
        <Spinner loading size="lg" />
      </div>
    </div>
  );
};

export default Dashboard;
