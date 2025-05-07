import { Skeleton } from "@nextui-org/react";
import React, { FC, useEffect, useState } from "react";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useGetCurrentUser } from "@/hooks/queries/user/useCurrentUser";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { UserPermissionNameType } from "@/types";

import AlertModal from "./v2/AlertModal";
import InfoBanner from "./v2/InfoBanner";
import Switch from "./v2/Switch";

type FeatureToggleProps = {
  featureFlag: string;
  displayFeatureName: string;
  permissionKey: UserPermissionNameType;
};

const FeatureToggle: FC<FeatureToggleProps> = ({
  featureFlag,
  displayFeatureName,
  permissionKey,
}) => {
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();

  const [isFeatureEnabled, setIsFeatureEnabled] = useState(
    !!store?.features_flag?.[featureFlag],
  );
  const featureModalController = useModal<{ value: boolean }>();
  const toast = useToast();
  const { data: user = null, isLoading } = useGetCurrentUser();
  const { hasPermission } = usePermissions(user);
  const updatePermissions = hasPermission(permissionKey);

  useEffect(() => {
    setIsFeatureEnabled(store?.features_flag?.[featureFlag] || false);
  }, [store, featureFlag, user]);

  const handleFeatureUpdate = () => {
    updateStore.mutate(
      {
        features_flag: {
          [featureFlag]: featureModalController.modalData.value,
        },
      },
      {
        onSuccess: () => {
          setIsFeatureEnabled(featureModalController.modalData.value);
          toast.success("Settings updated successfully");
        },
        onSettled: () => {
          featureModalController.closeModal();
        },
      },
    );
  };

  return (
    <>
      <div className="flex flex-col gap-2 py-2">
        <Skeleton isLoaded={!isLoading}>
          <div className="flex items-center justify-between rounded-md border border-pd-gray-300 bg-white p-4">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-medium">Feature Visibility:</h1>
              <h4 className="text-sm">Enable this feature</h4>
            </div>
            <Switch
              isDisabled={!updatePermissions}
              isSelected={isFeatureEnabled}
              onValueChange={(value) => {
                featureModalController.openModal({ value });
              }}
            />
          </div>
          {!isFeatureEnabled && (
            <InfoBanner
              iconVariant={"diamondInfo"}
              bannerVariant="warning"
              filled
              iconColor="#D72C0D"
              message="At the moment, this feature is turned off. Activate it to view it on your mobile app."
              baseClass="mt-2"
            />
          )}
        </Skeleton>
      </div>
      {featureModalController.isOpen && (
        <AlertModal
          controller={featureModalController}
          description={
            featureModalController.modalData?.value
              ? `Are you sure you want to enable the ${displayFeatureName} feature for your mobile app?`
              : `Are you sure you want to disable the ${displayFeatureName} feature for your mobile app?`
          }
          handler={handleFeatureUpdate}
          loading={updateStore.isPending}
          title={
            featureModalController.modalData?.value
              ? `Enable ${displayFeatureName} feature?`
              : `Disable ${displayFeatureName} feature?`
          }
        />
      )}
    </>
  );
};

export default FeatureToggle;
