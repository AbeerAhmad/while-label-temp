import { Link } from "@nextui-org/react";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { LoyaltyProgram } from "square";

import Table from "@/components/v2/Table";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { Incentives } from "@/types/Store";
import { getFromLocalStorage } from "@/utils";

import InfoBanner from "../../InfoBanner";
import Accordion from "../../v2/Accordion";
import Switch from "../../v2/Switch";
import IncentiveEventModal from "./IncentiveEventModal";

type IncentiveTableType = {
  key: string;
  event: string;
  no_of_points: string;
  active: ReactNode;
  edit: ReactNode;
};

const IncentiveTableColumns = [
  {
    key: "event",
    label: "Event",
  },
  {
    key: "no_of_points",
    label: "No. of points",
  },
  {
    key: "active",
    label: "Active",
  },
  {
    key: "edit",
    label: "",
  },
];

const defaultData = {
  active: true,
};

const IncentivesSettings: FC<{
  loyaltyProgram: LoyaltyProgram;
}> = ({ loyaltyProgram }) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const [incentiveTableData, setIncentiveTableData] = useState<
    IncentiveTableType[]
  >([]);
  const [terminology, setTerminology] = useState<string>();
  const [incentives, setIncentives] = useState<Incentives>();

  const controller = useModal<{
    type: string;
    points: string;
    isFirstSuccessfulOrder?: boolean;
  }>();

  const { data: store, isPlaceholderData, isLoading } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const { hasPermission } = usePermissions(user);

  const updateRewardsPermissions = hasPermission("rewards:update");

  useEffect(() => {
    if (store) {
      setIncentives(store.incentives ?? defaultData);
      updateIncentiveTableData(store.incentives ?? defaultData);
    }

    if (loyaltyProgram) {
      setTerminology(loyaltyProgram?.terminology?.other);
    }
  }, [loyaltyProgram, store]);

  const updateIncentiveTableData = (incentives: Incentives) => {
    const tableData: IncentiveTableType[] = [
      {
        key: "signup",
        event: "App Download/Signup",
        no_of_points: incentives.signup?.points?.toString() || "-",
        active: (
          <Switch
            isDisabled={!updateRewardsPermissions}
            isSelected={!!incentives.signup}
            onValueChange={() => toggleIncentive("signup")}
          />
        ),
        edit: (
          <Link
            isDisabled={!incentives.signup}
            className="cursor-pointer text-sm"
            onClick={() =>
              controller.openModal({
                type: "signup",
                points: (incentives.signup?.points as string) || "0",
              })
            }
          >
            Edit
          </Link>
        ),
      },
      {
        key: "checkout",
        event: "Successful Order",
        no_of_points:
          incentives.checkout?.points?.toString() ||
          incentives.first_checkout?.points?.toString() ||
          "-",
        active: (
          <Switch
            isDisabled={!updateRewardsPermissions}
            isSelected={!!incentives.checkout || !!incentives?.first_checkout}
            onValueChange={() => toggleIncentive("checkout")}
          />
        ),
        edit: (
          <Link
            isDisabled={!incentives.checkout && !incentives?.first_checkout}
            className="cursor-pointer text-sm"
            onClick={() =>
              controller.openModal({
                type: "checkout",
                points:
                  (incentives.checkout?.points as string) ||
                  (incentives.first_checkout?.points as string) ||
                  "0",
                isFirstSuccessfulOrder: !!incentives.first_checkout,
              })
            }
          >
            Edit
          </Link>
        ),
      },
    ];

    setIncentiveTableData(tableData);
  };

  const toggleIncentive = (incentiveKey: keyof Incentives) => {
    const incentives = store?.incentives ?? (defaultData as Incentives);
    const updatedIncentives = { ...incentives };

    if (incentiveKey === "checkout") {
      if (updatedIncentives?.checkout || updatedIncentives?.first_checkout) {
        delete updatedIncentives?.checkout;
        delete updatedIncentives?.first_checkout;
      } else {
        updatedIncentives.checkout = {
          points: 10,
          incentive_type: "points",
        } as any;
      }
    } else {
      if (updatedIncentives[incentiveKey]) {
        delete updatedIncentives[incentiveKey];
      } else {
        updatedIncentives[incentiveKey] = {
          points: 10,
          incentive_type: "points",
        } as any;
      }
    }

    setIncentives(updatedIncentives);
    updateIncentiveTableData(updatedIncentives);
    updateStore.mutate(
      { incentives: updatedIncentives },
      {
        onSuccess: () => {
          toast.success("Incentives updated successfully");
        },
      },
    );
  };

  const saveIncentive = (
    type: string,
    points: string,
    isFirstSuccessfulOrder: boolean,
  ) => {
    if (!incentives) return;

    const updatedIncentives = { ...incentives };

    if (type === "signup") {
      updatedIncentives.signup = {
        points,
        incentive_type: "points",
      };
    } else if (type === "checkout") {
      if (isFirstSuccessfulOrder) {
        delete updatedIncentives.checkout;
        updatedIncentives.first_checkout = {
          points,
          incentive_type: "points",
        };
      } else {
        delete updatedIncentives.first_checkout;
        updatedIncentives.checkout = {
          points,
          incentive_type: "points",
        };
      }
    }

    setIncentives(updatedIncentives);
    updateIncentiveTableData(updatedIncentives);
    updateStore.mutate(
      { incentives: updatedIncentives },
      {
        onSuccess: () => {
          toast.success("Incentives updated successfully");
          controller.closeModal();
        },
      },
    );
  };

  if (!terminology) {
    return (
      <div>
        <InfoBanner
          message="Store does not have loyalty setup, in order to create or update an existing loyalty program visit your Square dashboard."
          className="h-[58px] bg-pd-blue-100 p-5"
        />
      </div>
    );
  }

  return (
    <>
      <Accordion
        textValue="Incentives"
        baseClass="bg-white rounded-[0.75rem] p-0 m-0"
        title={"App Incentive"}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h4 className="py-2 text-sm">
              Incentivize your customers when they perform certain actions on
              your mobile application by offering rewards.
            </h4>
            <div className="flex size-full flex-col gap-3  rounded-xl  ">
              <div className="pt-2 md:pt-0">
                <div className={"py-2"}>
                  <Table
                    removeWrapper
                    className="overflow-x-auto"
                    columns={IncentiveTableColumns}
                    rows={incentiveTableData}
                    isLoading={
                      isPlaceholderData || isLoading || updateStore.isPending
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Accordion>
      {controller.isOpen && (
        <IncentiveEventModal
          isLoading={updateStore.isPending}
          controller={controller}
          onSave={saveIncentive}
        />
      )}
    </>
  );
};

export default IncentivesSettings;
