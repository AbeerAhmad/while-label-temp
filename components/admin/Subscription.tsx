import getConfig from "next/config";
import { useRouter } from "next/router";
import React, {
  ChangeEvent,
  FC,
  useCallback,
  useEffect,
  useState,
} from "react";
import { RxOpenInNewWindow } from "react-icons/rx";

import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useToast from "@/hooks/v2/useToast";

import Title from "../PageHeader";
import Button from "../v2/Button";
import Input from "../v2/Input";

const { SUBSCRIPTION_WAIVER_ID, STRIPE_DOMAIN } =
  getConfig().publicRuntimeConfig;

const Subscription: FC = () => {
  const router = useRouter();

  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const [subscriptionId, setSubscriptionId] = useState("");
  const [loading, setLoading] = useState(false);

  const toast = useToast();

  useEffect(() => {
    if (store) {
      setSubscriptionId(String(store?.stripe_subscription_id) ?? "");
    }
  }, [store]);

  const updateStore = () => {
    setLoading(true);
    updateAdminStore.mutate(
      {
        stripe_subscription_id: subscriptionId,
      },
      {
        onSuccess: () => {
          toast.success("Subscription id updated successfully.");
        },
        onSettled: () => {
          setLoading(false);
        },
      },
    );
  };

  const getSubscriptionStatus = useCallback(() => {
    if (store) {
      if (!store.stripe_subscription_id) {
        return (
          <span className="rounded-2xl bg-gray-200 px-4 py-2 font-normal">
            Unsubscribed account
          </span>
        );
      }

      if (store.stripe_subscription_id === SUBSCRIPTION_WAIVER_ID) {
        return (
          <span className="rounded-2xl bg-blue-300 px-4 py-2 font-normal text-blue-900">
            Free account
          </span>
        );
      }

      switch (store.stripe_subscription?.paid) {
        case true:
          return (
            <span className="rounded-2xl bg-green-200 px-4 py-2 font-normal text-green-800">
              Paid account
            </span>
          );
        case false:
          return (
            <span className="rounded-2xl bg-red-200 px-4 py-2 font-normal text-red-800">
              Inactive
            </span>
          );
        default:
          break;
      }

      if (
        store.stripe_subscription?.trial_period &&
        store.stripe_subscription?.trial_period > 0
      ) {
        return (
          <span className="rounded-2xl bg-yellow-200 px-4 py-2 font-normal text-yellow-800">
            Trial account
          </span>
        );
      }
    }

    return <></>;
  }, [store]);

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Title content="Subscription" />
          <p>View subscription details for this store</p>
        </div>
      </div>

      <div className="flex w-[342px] flex-col gap-5">
        <div>
          <p className="mb-5 font-semibold">Status</p>
          {getSubscriptionStatus()}
        </div>

        {store?.stripe_subscription_id &&
          store.stripe_subscription_id !== SUBSCRIPTION_WAIVER_ID && (
            <div className="flex gap-2">
              <a
                href={`${String(STRIPE_DOMAIN)}/subscriptions/${
                  store.stripe_subscription_id
                }`}
                target="_blank"
                rel="noreferrer"
              >
                View subscription
              </a>
              <RxOpenInNewWindow color="#0171EA" />
            </div>
          )}

        <div>
          <Input
            label="Subscription ID"
            placeholder="Enter the subscription id"
            value={subscriptionId}
            onChange={(evt: ChangeEvent<HTMLInputElement>) => {
              setSubscriptionId(evt.target.value);
            }}
          />
        </div>

        <div>
          <Button
            onClick={updateStore}
            isLoading={loading}
            isDisabled={subscriptionId.length < 1}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Subscription;
