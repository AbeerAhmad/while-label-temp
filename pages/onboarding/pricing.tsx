import getConfig from "next/config";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import PricingPlans from "@/components/pricing/PricingPlans";
import Spinner from "@/components/v2/Spinner";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { withSessionSsr } from "@/lib/withSession";
const { SUBSCRIPTION_WAIVER_ID } = getConfig().publicRuntimeConfig;

const Pricing: FC = () => {
  const router = useRouter();
  const { data: store } = useGetActiveStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (
      store &&
      store.stripe_subscription?.paid &&
      store?.stripe_subscription_id !== SUBSCRIPTION_WAIVER_ID
    ) {
      void (async () => {
        setLoading(true);
        await router.replace("/dashboard");
      })();
    }
  }, [router.query?.store_id, store]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center">
          <Spinner loading={loading} size="lg" />
        </div>
      </div>
    );
  }

  return <PricingPlans />;
};

export default Pricing;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const storeHasAccess = req.session[sessionConfig.storeHasAccess];
  if (!storeHasAccess) {
    return {
      redirect: {
        destination: "/signin",
        permanent: false,
      },
    };
  }
  return {
    props: {
      ...(req.session[sessionConfig.trialExpired] && { noTrial: true }),
    },
  };
});
