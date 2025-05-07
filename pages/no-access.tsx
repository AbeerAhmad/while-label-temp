import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import Spinner from "@/components/v2/Spinner";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import serverApi from "../lib/apiInstances/serverApi";
import { withSessionSsr } from "../lib/withSession";
import { logout, squareAuthURL } from "../utils/auth";

const NoAccess: FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [loggingOut, setLogout] = useState(false);

  const { data: store, isLoading } = useGetActiveStore();

  useEffect(() => {
    if (store) {
      if (store.active) {
        setLoading(true);
        void (async () => {
          await serverApi.post(`/auth/set-access`, { active: store?.active });
          await router.replace("/dashboard");
        })();
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [store]);

  if (isLoading) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center">
          <p className="text-2xl font-semibold">Verifying POS integration...</p>
          <Spinner loading={loading} size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex size-full items-center justify-center">
      <div>
        <div className="flex items-center justify-center">
          <Image src="/Link.gif" alt="gif" height={200} width={200} />
        </div>
        <div className="w-[396px] text-center">
          <div className="my-5 text-[29px]">
            <p>Welcome to</p>
            <p className="font-semibold">Per Diem</p>
          </div>
          <p className="mb-5 text-[18px]">
            We were unable to connect your store to your Square POS, try again.
          </p>

          <div className="flex justify-center gap-2">
            <Button
              className="font-semibold"
              onClick={async () => {
                setRedirecting(true);
                await serverApi.post("/oauth/set-source", {
                  source: "dashboard",
                });
                const url = squareAuthURL();
                window.location.replace(url);
              }}
              isDisabled={redirecting}
              isLoading={redirecting}
            >
              Connect to POS
            </Button>
            <Button
              className="font-semibold"
              onClick={async () => {
                setLogout(true);
                await logout();
                await router.replace("/signin");
              }}
              isDisabled={loggingOut}
              isLoading={loggingOut}
            >
              Logout
            </Button>
          </div>
        </div>
        <div className="mt-[142px] flex justify-center gap-1">
          <span>Got a question?</span>
          <a href="mailto:support@tryperdiem.com">support@tryperdiem.com</a>
        </div>
      </div>
    </div>
  );
};

export default NoAccess;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
