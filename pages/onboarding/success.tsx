import { useRouter } from "next/router";
import React, { FunctionComponent, useEffect, useState } from "react";

import Spinner from "@/components/v2/Spinner";
import { STRIPE_CALLBACK_STATUS } from "@/config/constants";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import serverApi from "@/lib/apiInstances/serverApi";
import { withSessionSsr } from "@/lib/withSession";

const ThankYou: FunctionComponent = () => {
  const router = useRouter();

  const updateStore = useUpdateStore();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (router.query.session_id) {
      setLoading(true);
      void (async () => {
        try {
          // Retrieve subscription id from session_id attribute
          const stripeSession = await serverApi.put(`/auth/confirm-payment`, {
            session_id: router.query.session_id,
          });
          // update store stripe subscription id
          const { id, ...stripePlan } = stripeSession.data;

          const store = await updateStore.mutateAsync({
            stripe_subscription_id: id,
            stripe_plan: {
              ...stripePlan,
            },
          });

          await serverApi.post(`/auth/stripe-success`, {
            store: {
              name: store.name,
              store_id: store.store_id,
              email: store.email,
            },
            stripePlan,
          });

          void router.replace(
            `/dashboard/app-customization?payment=${STRIPE_CALLBACK_STATUS.SUCCESS}`,
          );
        } catch (error) {
          void router.replace(
            `/dashboard/app-customization?payment=${STRIPE_CALLBACK_STATUS.FAILED}`,
          );
        }
      })();
    }
  }, [router.query]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center">
        <Spinner loading={loading} size="lg" />
        <h1 className="pt-2">PLease wait...</h1>
      </div>
    </div>
  );
};

export default ThankYou;

export const getServerSideProps = withSessionSsr(() => ({
  props: {},
}));
