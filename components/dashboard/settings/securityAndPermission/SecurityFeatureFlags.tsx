import React, { useEffect, useState } from "react";

import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Switch from "@/components/v2/Switch";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const FEATURE_FLAG_COPY = {
  block_customer_on_multiple_high_risk_transactions:
    "blocking of customers with 3 high-risk transactions within 24 hours",
};

const SecurityFeatureFlags = () => {
  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig?.user);
  const { hasPermission } = usePermissions(user);

  const updateFeatureFlagPermissions = hasPermission("featureFlag:update");

  const { data: store } = useGetActiveStore();
  const [
    blockCustomerOnMultipleHighRiskTransactions,
    setBlockCustomerOnMultipleHighRiskTransactions,
  ] = useState(false);
  const confirmationModal = useModal<{
    title: string;
    message: string;
    key: string;
    value: boolean;
  }>();
  const toast = useToast();

  const updateFeatures = async (key: string, value: boolean) => {
    if (!updateFeatureFlagPermissions) {
      return toast.error("Insufficient permissions to update feature flags");
    }
    try {
      await updateStore.mutateAsync({
        features_flag: {
          [key]: value,
        },
      });
      toast.success("Feature flag updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleFeatureFlagChange = (
    key: keyof typeof FEATURE_FLAG_COPY,
    value: boolean,
  ) => {
    confirmationModal.openModal({
      title: "Confirm Feature Flag Change",
      message: `Are you sure you want to ${value ? "enable" : "disable"} ${
        FEATURE_FLAG_COPY[key]
      } ?`,
      key,
      value,
    });
  };

  const handleConfirmation = async () => {
    const { key, value } = confirmationModal.modalData;
    await updateFeatures(key, value);
    switch (key) {
      case "block_customer_on_multiple_high_risk_transactions":
        setBlockCustomerOnMultipleHighRiskTransactions(value);
        break;
    }
    confirmationModal.closeModal();
  };
  useEffect(() => {
    if (store) {
      const featureFlag = store?.features_flag;
      setBlockCustomerOnMultipleHighRiskTransactions(
        featureFlag?.block_customer_on_multiple_high_risk_transactions ?? false,
      );
    }
  }, [store]);

  return (
    <div className="pt-2">
      <div className="flex-warp flex flex-col gap-3">
        <div className="flex items-center justify-between text-[#002752]">
          <div className="flex items-center gap-3">
            <p>
              Block high-risk transactions and block customers who make 3
              high-risk transactions within 24 hours{" "}
              <Chip className="bg-[#AEE9D1]">Recommended</Chip>
            </p>{" "}
          </div>
          <Switch
            isDisabled={!updateFeatureFlagPermissions}
            isSelected={blockCustomerOnMultipleHighRiskTransactions}
            onValueChange={(value) =>
              handleFeatureFlagChange(
                "block_customer_on_multiple_high_risk_transactions",
                value,
              )
            }
          />
        </div>
      </div>
      <ConfirmationModal
        onOpen={confirmationModal.openModal}
        isOpen={confirmationModal.isOpen}
        onOpenChange={confirmationModal.onOpenChange}
        onClose={confirmationModal.closeModal}
        title={confirmationModal.modalData?.title || ""}
        successButtonLoader={updateStore.isPending}
        isDisabled={updateStore.isPending || !updateFeatureFlagPermissions}
        handleSubmit={handleConfirmation}
      >
        <p>{confirmationModal.modalData?.message || ""}</p>
      </ConfirmationModal>
    </div>
  );
};

export default SecurityFeatureFlags;
