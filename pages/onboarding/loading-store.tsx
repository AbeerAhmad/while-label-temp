import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import Spinner from "@/components/v2/Spinner";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { withSessionSsr } from "@/lib/withSession";

const LoadingStore: FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const queryClient = useQueryClient();

  useEffect(() => {
    if (router.query?.store_id) {
      void (async () => {
        try {
          const { data } = await serverApi.get(
            `/stores/${String(router.query?.store_id)}`,
          );

          localStorage.setItem(
            sessionConfig.activeStore,
            String(data?.store?.store_id),
          );
          queryClient.setQueryData(
            ["store", data?.store?.store_id],
            data.store,
          );
          localStorage.setItem(
            sessionConfig.store,
            JSON.stringify(data?.store),
          );
          setLoading(false);
          void router.replace("/onboarding/pricing");
        } catch (error) {
          //
        }
      })();
    }
  }, [router.query]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center">
      {loading ? (
        <Spinner loading={true} size="lg" />
      ) : (
        <Image width={76} height={76} src="/done.png" alt="done" />
      )}
      <h1 className="pt-2 text-lg font-medium">Connecting to Square</h1>
      <p className="text-sm">Do not refresh or close this page</p>
    </div>
  );
};

export default LoadingStore;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  if (!isLoggedIn) {
    return {
      redirect: {
        destination: "/signin",
        permanent: false,
      },
    };
  }
  return {
    props: {},
  };
});
