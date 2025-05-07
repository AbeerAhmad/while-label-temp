import { Tab, Tooltip } from "@nextui-org/react";
import { useRouter } from "next/router";
import React, { FC, useCallback, useEffect, useState } from "react";
import { AiOutlineInfoCircle } from "react-icons/ai";

import Title from "@/components/PageHeader";
import Button from "@/components/v2/Button";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Switch from "@/components/v2/Switch";
import {
  FEATURE_FLAGS,
  FEATURE_FLAGS_ADVANCE_SECTIONS,
  FEATURE_FLAGS_BASIC_SECTIONS,
  FEATURE_FLAGS_EXPLANATION,
  PAID_FEATURE,
} from "@/config/constants";
import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import { isEqualObject } from "@/utils";

import Tabs from "../v2/Tabs";

const StoreSettings: FC = () => {
  const router = useRouter();
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );
  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const featureFlagsKeys = Object.values(FEATURE_FLAGS);
  const featureFlags: { [key: string]: boolean } = {};

  featureFlagsKeys.forEach((k) => {
    featureFlags[k] = false;
  });

  const [loading, setLoading] = useState(false);
  const [flags, setFlags] = useState(featureFlags);
  const toast = useToast();
  const updateFeaturesController = useModal();

  const featuresUpToDate = useCallback(() => {
    if (!store?.features_flag) {
      return false;
    }
    return isEqualObject(store.features_flag, flags);
  }, [flags]);

  useEffect(() => {
    if (store) {
      featureFlagsKeys.forEach((k) => {
        if (!store?.features_flag?.[k]) {
          featureFlags[k] = false;
        } else {
          featureFlags[k] = store?.features_flag?.[k];
        }
      });
      setFlags({
        ...featureFlags,
        ...(store.features_flag as { [key: string]: boolean }),
      });
    } else {
      setFlags(flags);
    }
  }, [store]);

  const getFeatureKey = (value: string) =>
    Object.entries(FEATURE_FLAGS).find(([, v]) => v === value)?.[0];

  const updateFeatures = () => {
    setLoading(true);
    updateAdminStore.mutate(
      { features_flag: flags },
      {
        onSuccess: () => {
          updateFeaturesController.closeModal();
          toast.success("Feature flags updated");
        },
        onSettled: () => {
          setLoading(false);
        },
      },
    );
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Title content="Features" className="text-[#002752]" />
        </div>
      </div>
      <div className="mb-6 text-[#002752]">
        Turn on/off features for this store.
      </div>

      <Tabs className="w-full">
        <Tab title="Basic" key={"Basic"}>
          <div className="flex w-full flex-col gap-4">
            {Object.entries(FEATURE_FLAGS_BASIC_SECTIONS).map(
              ([section, keys], index) => {
                return (
                  <>
                    <span className="font-medium text-[#002752]">
                      {section}
                    </span>
                    {keys
                      ?.filter((k) => featureFlagsKeys?.includes(k))
                      .map((k, i) => (
                        <div
                          key={i.toString()}
                          className="flex items-center justify-between text-[#002752]"
                        >
                          <Tooltip
                            showArrow
                            delay={500}
                            placement="right-end"
                            className="max-w-72 break-words"
                            color="foreground"
                            key={i.toString()}
                            content={FEATURE_FLAGS_EXPLANATION?.[k] ?? ""}
                          >
                            <div className="flex cursor-context-menu gap-3">
                              <div className="flex items-center gap-1">
                                {getFeatureKey(k)}
                                <AiOutlineInfoCircle size={18} />
                              </div>
                              {PAID_FEATURE.includes(k) && (
                                <div className="flex h-[20px] w-[35px] items-center justify-center rounded-xl bg-[#E4E5E7] text-xs text-[#202223] ">
                                  Pro
                                </div>
                              )}
                            </div>
                          </Tooltip>
                          <Switch
                            isSelected={flags[k]}
                            onValueChange={() => {
                              const temp = { ...flags };
                              temp[k] = !flags[k];
                              setFlags(temp);
                            }}
                          />
                        </div>
                      ))}
                    {index + 1 <
                      Object.entries(FEATURE_FLAGS_BASIC_SECTIONS).length && (
                      <hr color="#AEB1B5" />
                    )}
                  </>
                );
              },
            )}

            <div>
              <Button
                onClick={updateFeaturesController.openModal}
                isDisabled={featuresUpToDate()}
              >
                <span>Save</span>
              </Button>
            </div>
          </div>
        </Tab>
        <Tab title="Advance" key={"Advance"}>
          <div className="flex w-full flex-col gap-4">
            {Object.entries(FEATURE_FLAGS_ADVANCE_SECTIONS).map(
              ([section, keys], index) => {
                return (
                  <>
                    <span className="font-medium text-[#002752]">
                      {section}
                    </span>
                    {keys
                      ?.filter((k) => featureFlagsKeys?.includes(k))
                      .map((k, i) => (
                        <div
                          key={i.toString()}
                          className="flex items-center justify-between text-[#002752]"
                        >
                          <Tooltip
                            showArrow
                            delay={500}
                            placement="right-end"
                            className="max-w-72 break-words"
                            color="foreground"
                            key={i.toString()}
                            content={FEATURE_FLAGS_EXPLANATION?.[k] ?? ""}
                          >
                            <div className="flex cursor-context-menu gap-3">
                              <div className="flex items-center gap-1">
                                {getFeatureKey(k)}
                                <AiOutlineInfoCircle size={18} />
                              </div>

                              {PAID_FEATURE.includes(k) && (
                                <div className="flex h-[20px] w-[35px] items-center justify-center rounded-xl bg-[#E4E5E7] text-xs text-[#202223] ">
                                  Pro
                                </div>
                              )}
                            </div>
                          </Tooltip>
                          <Switch
                            isSelected={flags[k]}
                            onValueChange={() => {
                              const temp = { ...flags };
                              temp[k] = !flags[k];
                              setFlags(temp);
                            }}
                          />
                        </div>
                      ))}
                    {index + 1 <
                      Object.entries(FEATURE_FLAGS_ADVANCE_SECTIONS).length && (
                      <hr color="#AEB1B5" />
                    )}
                  </>
                );
              },
            )}

            <div>
              <Button
                onClick={updateFeaturesController.openModal}
                isDisabled={featuresUpToDate()}
              >
                <span>Save</span>
              </Button>
            </div>
          </div>
        </Tab>
      </Tabs>

      <ConfirmationModal
        isDisabled={!updateFeaturesController}
        isOpen={updateFeaturesController.isOpen}
        onOpenChange={updateFeaturesController.onOpenChange}
        onClose={updateFeaturesController.closeModal}
        title="Update features?"
        successButtonLoader={loading}
        handleSubmit={updateFeatures}
      >
        <div className="my-5">
          Are you sure you want to update feature flags for this store?
        </div>
      </ConfirmationModal>
    </div>
  );
};

export default StoreSettings;
