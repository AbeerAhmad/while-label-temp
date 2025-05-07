import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import Button from "@/components/v2/Button";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import { withSessionSsr } from "../lib/withSession";
import { Store } from "../types";
import { logout } from "../utils/auth";

const TrialExpired: FC = () => {
  const router = useRouter();
  const [store, setStore] = useState<Store>();
  const [redirecting, setRedirecting] = useState(false);
  const [loggingOut, setLogout] = useState(false);

  const { data: storeObj } = useGetActiveStore();

  useEffect(() => {
    if (storeObj) {
      setStore(storeObj);
    }
  }, [storeObj]);

  return (
    <div className="flex items-center justify-center">
      <div className="mt-16">
        <div className="flex items-center justify-center">
          <Image
            src="/credit-cards.png"
            alt="credit-cards-image"
            height={130}
            width={178}
          />
        </div>
        <div className="w-[396px] text-center">
          <div className="my-5 text-[29px]">
            <p>{store?.stripe_subscription?.trial_period}-days Trial Ended</p>
          </div>
          <p className="mb-5 text-[18px]">
            Your 14-days trial has ended. Click on the button below to go Pro.
          </p>

          <div className="flex justify-center gap-2">
            <Button
              className="font-semibold"
              onClick={() => {
                setRedirecting(true);
                void router.push("/onboarding/pricing");
              }}
              isDisabled={redirecting}
              isLoading={redirecting}
            >
              Go live
            </Button>
            <Button
              className="font-semibold"
              variant="bordered"
              onClick={async () => {
                setLogout(true);
                await logout();
                await router.replace("/signin");
              }}
              isDisabled={loggingOut}
              isLoading={loggingOut}
            >
              Sign out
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

export default TrialExpired;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
