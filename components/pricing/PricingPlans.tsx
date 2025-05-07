import { Link } from "@nextui-org/react";
import { loadStripe } from "@stripe/stripe-js";
import getConfig from "next/config";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect, useRef, useState } from "react";
import { RiCheckboxCircleFill } from "react-icons/ri";

import { PLAN_PRICING, PLAN_TYPE, STRIPE_INTERVALS } from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { CheckoutSubscriptionBodyType, Location, PlanType } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import OnboardingWizard from "../OnboardingWizard";
import Button from "../v2/Button";
import Spinner from "../v2/Spinner";
import PlanFeatures from "./PlanFeatures";
import PricingLocations from "./PricingLocations";

const { STRIPE_PUBLISHABLE_KEY } = getConfig().publicRuntimeConfig;

const PricingPlans: FC = () => {
  const router = useRouter();
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data: store } = useGetActiveStore();

  const [proPlan, setProPlan] = useState<PlanType>({
    type: PLAN_TYPE.PRO,
    price: PLAN_PRICING.pro,
    locations: [],
  });
  const [starterPlan, setStarterPlan] = useState<PlanType>({
    type: PLAN_TYPE.STARTER,
    price: PLAN_PRICING.starter,
    locations: [],
  });
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationLoader, setLocationLoader] = useState(false);
  const intervalRef = useRef<NodeJS.Timer | null>(null);
  const [searchText, setSearchText] = useState("");

  const locationSelectionController = useModal<{ plan: PlanType }>();
  const featuresController = useModal<{ plan: PlanType }>();
  const toast = useToast();

  const callback = (data: PlanType) => {
    data.type == PLAN_TYPE.STARTER
      ? setStarterPlan({ ...starterPlan, ...data })
      : setProPlan({ ...proPlan, ...data });
  };

  const getLocations = async () => {
    try {
      const { data } = await serverApi.get(
        `/stores/${String(storeId)}/locations`,
        {
          params: {
            ...(searchText.length > 0 && { q: searchText }),
          },
        },
      );

      if (data?.locations?.length > 0 && !searchText.length) {
        setLocations(data.locations as Location[]);
        setStarterPlan({
          ...starterPlan,
          locations: [data.locations?.[0]?.location_id],
        });
        setProPlan({
          ...proPlan,
          locations: [data.locations?.[0]?.location_id],
        });
        if (intervalRef.current)
          clearInterval(intervalRef?.current as NodeJS.Timeout);
        setLocationLoader(false);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleCheckout = async (data: PlanType) => {
    if (storeId && store) {
      setLoading(true);
      const stripe = await loadStripe(String(STRIPE_PUBLISHABLE_KEY) ?? "");
      const body: CheckoutSubscriptionBodyType = {
        interval: STRIPE_INTERVALS.MONTHLY,
        amount: data.price,
        plan: data.type,
        planDescription: `Subscribe for $${data.price} per month for ${data.locations.length} locations.`,
        storeId: storeId,
        storeName: store?.name,
      };
      try {
        const { data } = await serverApi.post(`/auth/checkout`, body);
        const sessionId = data.id!;
        void stripe?.redirectToCheckout({ sessionId });
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    intervalRef.current = setInterval(getLocations, 1000);
    return () => {
      if (intervalRef.current)
        clearInterval(intervalRef.current as NodeJS.Timeout);
    };
  }, []);

  return (
    <div className="flex size-full flex-col items-center justify-between gap-5">
      <OnboardingWizard step={3} />
      <Spinner
        label="Loading your locations..."
        loading={locationLoader}
        overlayEffect
      />

      <h1 className="px-4 text-[29px] font-medium md:px-0 md:text-3xl">
        Pick your plan
      </h1>

      <div className="flex w-full flex-col items-center justify-center gap-4 md:flex-row">
        <div className="flex h-fit flex-col items-center gap-4 rounded-none shadow-none md:flex-row md:items-start md:gap-0 md:rounded-lg md:shadow">
          <div className="flex h-[662px] flex-col justify-between rounded-lg px-[35px] py-[60px] shadow md:rounded-l-lg md:rounded-r-none md:shadow-none">
            <div>
              <div className="mb-[17.5px] flex w-full flex-col gap-5 px-2 pt-4">
                <div className="flex w-full flex-col gap-2">
                  <div className="flex flex-col gap-2">
                    <img
                      src="/onboarding/premium.svg"
                      alt="premium"
                      className="h-[72px] w-fit"
                    />
                    <div className="">
                      <span className="text-xl font-medium md:text-3xl ">
                        ${proPlan.price}
                      </span>
                      <span className="text-[#6D7175]">/mo</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm text-[#6D7175] md:text-base">
                    ${PLAN_PRICING.pro_location_price}/mo for each additional
                    location
                  </h4>
                </div>
              </div>
              <div className="flex flex-col gap-4 px-2">
                <h1 className="text-sm font-medium md:text-base">
                  What&apos;s included?
                </h1>
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm md:text-base">
                      {proPlan?.locations?.length} location
                    </h3>
                  </div>
                  <Link
                    onClick={() => {
                      locationSelectionController.openModal({
                        plan: proPlan,
                      });
                    }}
                    className="cursor-pointer text-sm underline underline-offset-2"
                  >
                    Add more locations
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <RiCheckboxCircleFill color="#0171EA" />
                  <h3 className="text-sm md:text-base">Subscription</h3>
                </div>
                <div className="flex items-center gap-2">
                  <RiCheckboxCircleFill color="#0171EA" />
                  <h3 className="text-sm md:text-base">Push notification</h3>
                </div>
              </div>
            </div>
            <div className="flex w-full flex-col gap-3 pt-1">
              <Button
                isLoading={loading}
                isDisabled={loading}
                variant="solid"
                color="primary"
                onClick={async () => {
                  await handleCheckout(proPlan);
                }}
                className="w-full rounded-full"
              >
                Get started
              </Button>
            </div>
          </div>

          <div className="flex h-[662px] flex-col justify-between rounded-lg bg-[#ECEBFF] px-[35px] py-[60px] shadow md:rounded-l-none md:rounded-r-lg md:shadow-none">
            <div>
              <div className="mb-[17.5px] flex w-full flex-col gap-5 px-2 pt-4">
                <div className="flex w-full flex-col gap-2">
                  <img
                    src="/onboarding/basic.svg"
                    alt="basic"
                    className="h-[72px] w-fit"
                  />
                  <div className="">
                    <span className="text-xl font-medium md:text-3xl ">
                      ${starterPlan.price}
                    </span>
                    <span className="text-[#6D7175]">/mo</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ">
                  <h4 className="text-sm text-[#6D7175] md:text-base">
                    ${PLAN_PRICING.starter_location_price}/mo for each
                    additional location
                  </h4>
                </div>
              </div>

              <div className="flex flex-col gap-4 px-2 ">
                <h1 className="text-sm font-medium md:text-base">
                  What&apos;s included?
                </h1>
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <RiCheckboxCircleFill color="#0171EA" />
                    <h3 className="text-sm md:text-base">
                      {starterPlan?.locations?.length} location
                    </h3>
                  </div>
                  <Link
                    onClick={() => {
                      locationSelectionController.openModal({
                        plan: starterPlan,
                      });
                    }}
                    className="cursor-pointer text-sm  underline underline-offset-2"
                  >
                    Add more locations
                  </Link>
                </div>
              </div>
            </div>
            <div className="flex w-full flex-col gap-3 pt-1">
              <Button
                isLoading={loading}
                isDisabled={loading}
                variant="bordered"
                color="primary"
                onClick={async () => {
                  await handleCheckout(starterPlan);
                }}
                className="w-full rounded-full"
              >
                Get started
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Link
        onClick={() => router.replace("/dashboard")}
        className="cursor-pointer text-sm text-[#202223] underline underline-offset-2"
      >
        Skip for now
      </Link>
      <PricingLocations
        locations={locations}
        locationSelectionController={locationSelectionController}
        callback={callback}
        setSearchText={setSearchText}
      />
      <PlanFeatures featuresController={featuresController} />
    </div>
  );
};

export default PricingPlans;
