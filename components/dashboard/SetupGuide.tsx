import { Image, Skeleton } from "@nextui-org/react";
import NextImage from "next/image";
import { useRouter } from "next/router";
import React, { FC, useCallback, useEffect, useState } from "react";

import ProgressBar from "@/components/ProgressBar";
import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Checkbox from "@/components/v2/Checkbox";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location, Product } from "@/types";
import { getErrorMessage } from "@/utils";

type DataType = {
  products: Product[];
  locations: Location[];
};

const SetupGuide: FC<{ scrollToItems: () => void }> = ({ scrollToItems }) => {
  const router = useRouter();
  const { data: store } = useGetActiveStore();
  const [loading, setLoading] = useState(false);
  const [loadingPage, setLoadingPage] = useState(false);

  const initialSetupData = [
    {
      attr: "location",
      heading: "Setup business hours",
      subtext:
        "Let your customers know when your store is open or closed for delivery and/or pickup.",
      buttonText: "Set hours",
      action: () => {
        setLoadingPage(true);
        void router.push("/dashboard/locations");
      },
      completed: false,
    },

    {
      attr: "primary_color",
      heading: "Choose your primary color",
      subtext: "Let your app reflect your brand primary color",
      buttonText: "Add color",
      action: () => {
        setLoadingPage(true);
        void router.push("/dashboard/app-customization");
      },
      completed: false,
    },
    {
      attr: "onboarding_config",
      heading: "Add onboarding images/texts",
      subtext: "Introduce your app to your customers the right way",
      buttonText: "Setup",
      action: () => {
        setLoadingPage(true);
        void router.push("/dashboard/settings/onboarding");
      },
      completed: false,
    },
    {
      attr: "promoted",
      heading: "Promote at least 3 items",
      subtext: "Customers get to buy more when items are promoted",
      buttonText: "Promote items",
      action: () => {
        // void router.push("/dashboard/items");
        scrollToItems();
      },
      completed: false,
    },
  ];

  const [data, setData] = useState(initialSetupData);
  const [setupData, setSetupData] = useState<DataType>({
    products: [],
    locations: [],
  });
  const [selectedGuide, setSelectedGuide] = useState(0);

  const toast = useToast();

  const getSetupProgress = useCallback(() => {
    const completedSteps = data.filter((v) => v.completed).length;
    const totalSteps = data.length;
    return (completedSteps * 100) / totalSteps;
  }, [data]);

  const getLocations = async () => {
    try {
      const { data } = await serverApi.get(
        `/stores/${store?.store_id as string}/locations`,
      );
      if (data?.locations?.length) {
        return data.locations as Location[];
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const getPromotedProducts = async () => {
    try {
      const params = {
        visible: "all",
        promoted: true,
      };

      const {
        data: { products: promotedData },
      }: { data: { products: Product[]; total_products: number } } =
        await serverApi.get(
          `/stores/${store?.store_id as string}/products/get-all`,
          { params },
        );

      return promotedData;
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const computeData = useCallback(() => {
    setData((values) => {
      const { onboarding_config, primary_color } = store ?? {};

      return values.map((value) => {
        let completed = value.completed;
        switch (value.attr) {
          case "onboarding_config":
            completed = !!onboarding_config?.length;
            break;
          case "primary_color":
            completed = !!primary_color;
            break;
          case "promoted":
            completed =
              setupData.products.filter((p) => p.promoted).length >= 3;
            break;
          case "location":
            completed = setupData.locations?.length
              ? setupData.locations.some(
                  (location) =>
                    (location.pickup || location.delivery) &&
                    (location.pickup_hours.length ||
                      location.delivery_hours.length),
                )
              : false;
            break;
          default:
            break;
        }
        // Return a new object with the updated completed value
        return { ...value, completed };
      });
    });
  }, [setupData]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [locationsData, productsData] = await Promise.all([
        getLocations(),
        getPromotedProducts(),
      ]);

      setSetupData({
        locations: locationsData ?? [],
        products: productsData ?? [],
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (store) {
      void fetchData();
    }
  }, [store]);

  useEffect(() => {
    computeData();
  }, [setupData]);

  return (
    <div className="flex w-full justify-center">
      {loading ? (
        <div className="w-full  rounded-lg p-4 shadow-md">
          <Skeleton className="h-10 w-full rounded-md bg-default-200" />
        </div>
      ) : (
        <div className="w-full">
          <div className=" bg-white">
            <Accordion
              triggerClass="py-0"
              contentClass="border-t border-pd-gray-300 py-0"
              className="border-1 border-pd-gray-300"
              showOpenAccordion={false}
              title={
                <div className="flex w-full flex-col items-start justify-start gap-2 py-2">
                  <h1 className="font-medium">Setup guide</h1>
                  <p className="text-sm font-normal">
                    Use this personalized guide to get your store up and running
                  </p>
                  <div className="flex w-full items-center gap-2 text-sm font-normal">
                    <p className="flex">
                      {`${data.filter((val) => val.completed).length} of ${
                        data.length
                      } tasks completed`}
                    </p>
                    <div className="flex-1">
                      <ProgressBar completed={getSetupProgress()} />
                    </div>
                  </div>
                </div>
              }
            >
              <div className="flex w-full pt-2">
                <div className="w-full">
                  {data?.map((step, index) => (
                    <button
                      key={index.toString()}
                      className={`flex w-full cursor-pointer items-start gap-1 border-t border-t-[#F4F5F7] ${
                        selectedGuide === index ? "bg-[#F6F6F7]" : ""
                      }  p-4`}
                      onClick={() => {
                        setSelectedGuide(index);
                      }}
                    >
                      <Checkbox
                        className="cursor-default"
                        isSelected={step.completed}
                        isReadOnly
                      />
                      <div className="flex w-full justify-between">
                        <div className="flex flex-col items-start gap-3">
                          <div className="flex flex-col gap-2">
                            <h1 className="text-start">{step.heading}</h1>
                            <p
                              className={`w-full text-start text-sm ${
                                selectedGuide === index ? "block" : "hidden"
                              }`}
                            >
                              {step.subtext}
                            </p>
                          </div>
                          {!step.completed && selectedGuide === index && (
                            <Button
                              isLoading={loadingPage}
                              isDisabled={loadingPage}
                              onClick={step.action}
                            >
                              {step.buttonText}
                            </Button>
                          )}
                        </div>
                        {selectedGuide === index && (
                          <Image
                            as={NextImage}
                            src={`/setup-guide/${step.attr}.svg`}
                            width={100}
                            height={100}
                            alt={step.attr}
                            className=" hidden object-contain sm:block"
                          />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </Accordion>
          </div>
        </div>
      )}
    </div>
  );
};

export default SetupGuide;
