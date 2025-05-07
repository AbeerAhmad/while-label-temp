import { Divider } from "@nextui-org/react";
import React, { FC, useState } from "react";

import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import Accordion from "../../../v2/Accordion";
import Button from "../../../v2/Button";
import Chip from "../../../v2/Chip";
import ConfirmationModal from "../../../v2/ConfirmationModal";
import Switch from "../../../v2/Switch";
import FraudulentTransactions from "./TransactionManagement";

const Payments: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store, isError, error } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const toast = useToast();
  const cardConfirmationController = useModal<{ enableCards: boolean }>();

  const { hasPermission } = usePermissions(user);
  const updatePaymentsPermissions = hasPermission("payments:update");

  const isFeaturesFlagEnabled = !!store?.features_flag?.disable_cc_and_debit;

  const [isCardEnabled, setIsCardEnabled] = useState(!isFeaturesFlagEnabled);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="bg-white pb-4 md:p-4">
      <div className="flex flex-row items-center py-4 pl-13 shadow-sm  md:pl-0 md:pt-0 md:shadow-none">
        <h3 className="text-xl font-medium ">Payments</h3>
      </div>
      <div className="border-1 md:rounded-xl">
        <Accordion
          className=" !rounded-none !border-none !bg-white !p-0 md:!rounded-xl"
          titleClass="!p-0 font-medium text-xl"
          headingClass="px-4 py-2"
          contentClass="border-t border-pd-gray-300 p-0"
          title="Supported payment methods"
        >
          <div className="flex flex-col gap-6 p-4">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-medium">Social payments</h1>
                <Chip size="sm" className="bg-[#A4E8F2]">
                  Default payment method
                </Chip>
              </div>

              <p className="text-sm">
                Allow your customers to utilize Apple Pay and Google Pay for
                payments.
              </p>
            </div>
            <Divider />
            <div className="flex flex-col gap-2">
              <div className="flex w-full flex-wrap items-center justify-between">
                <h1 className="font-medium">Debit/Credit Cards</h1>
                <Switch
                  isDisabled={!updatePaymentsPermissions}
                  isSelected={isCardEnabled}
                  onValueChange={(value) =>
                    cardConfirmationController.openModal({ enableCards: value })
                  }
                />
              </div>

              <p className="text-sm">
                Allow your customers to make payments using their debit or
                credit cards.
              </p>
            </div>
          </div>
          <Divider />
          <div className="flex justify-end p-5">
            <Button
              onClick={() => {
                updateStore.mutate(
                  {
                    features_flag: {
                      disable_cc_and_debit: !isCardEnabled,
                    },
                  },
                  {
                    onSuccess: () => {
                      toast.success("Supported payment methods updated");
                    },
                  },
                );
              }}
              isLoading={updateStore.isPending}
              isDisabled={
                !isFeaturesFlagEnabled === isCardEnabled ||
                updateStore.isPending ||
                !updatePaymentsPermissions
              }
              type="submit"
            >
              Save
            </Button>
          </div>
        </Accordion>
      </div>
      <div>
        <FraudulentTransactions />
      </div>
      <ConfirmationModal
        isOpen={cardConfirmationController.isOpen}
        onOpenChange={cardConfirmationController.onOpenChange}
        onClose={cardConfirmationController.closeModal}
        title={`${
          cardConfirmationController.modalData?.enableCards
            ? "Enable"
            : "Disable"
        } support for Debit/Credit Cards?`}
        handleSubmit={() => {
          setIsCardEnabled(cardConfirmationController.modalData?.enableCards);
          cardConfirmationController.closeModal();
        }}
      >
        <h3 className="py-2">
          Are you certain you wish to{" "}
          {cardConfirmationController.modalData?.enableCards
            ? "activate"
            : "deactivate"}{" "}
          the option for debit/credit card support as payment methods within
          your mobile application?
        </h3>
      </ConfirmationModal>
    </div>
  );
};

export default Payments;
