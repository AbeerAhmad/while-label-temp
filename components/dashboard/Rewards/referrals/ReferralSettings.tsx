import { Link } from "@nextui-org/react";
import { FormikHelpers } from "formik";
import React, { FC, ReactNode, useEffect, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Switch from "@/components/v2/Switch";
import Table from "@/components/v2/Table";
import { REFERRAL_SELECTION } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { ReferralsType } from "@/types/Store";
import { getFromLocalStorage } from "@/utils";

import ReferralEventModal from "./ReferralEventModal";

const initialReferralsData: ReferralsType = {
  enabled: false,
  reward_type: "POINTS",
  referrer_reward: 1,
  referee_reward: 1,
};

type ReferralTableType = {
  key: string;
  event: string;
  no_of_points_referrer: string;
  no_of_points_referee: string;
  active: ReactNode;
  edit: ReactNode;
};

const ReferralTableColumns = [
  {
    key: "event",
    label: "Event",
  },
  {
    key: "no_of_points_referrer",
    label: "No. of points - Referrer",
  },
  {
    key: "no_of_points_referee",
    label: "No. of points - Referee",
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

const ReferralSettings: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store, isLoading, isPlaceholderData } = useGetActiveStore();

  const [referralTableData, setReferralTableData] = useState<
    ReferralTableType[]
  >([]);

  const updateStore = useUpdateStore();
  const controller = useModal<{
    referrer_reward: string;
    referee_reward: string;
    selected_option: string;
  }>();

  const toast = useToast();
  const skeleton = useSkeleton();
  const { hasPermission } = usePermissions(user);
  const updateRewardsPermissions = hasPermission("rewards:update");

  const handleStoreUpdate = (
    data: {
      referrer_reward: string;
      referee_reward: string;
      selected_option: string;
    },
    helpers: FormikHelpers<{
      referrer_reward: string;
      referee_reward: string;
    }>,
  ) => {
    if (!updateRewardsPermissions) {
      toast.error("Insufficient permission to update App referral settings");
      return;
    }
    const payload = {
      referrals: {
        ...store?.referrals,
        referrer_reward:
          data?.selected_option === REFERRAL_SELECTION.refereeOnly
            ? 0
            : parseInt(data?.referrer_reward),
        referee_reward:
          data?.selected_option === REFERRAL_SELECTION.referrerOnly
            ? 0
            : parseInt(data?.referee_reward),
      },
    };

    updateStore.mutate(payload, {
      onSuccess: () => {
        toast.success("Referral rewards updated");
        helpers.resetForm();
        controller.closeModal();
      },
    });
  };

  const toggleReferral = (value: boolean) => {
    if (!updateRewardsPermissions) {
      toast.error("Insufficient permission to update App referral settings");
      return;
    }

    const updatedReferrals = {
      ...store?.referrals,
      enabled: value,
    };

    updateStore.mutate(
      { referrals: updatedReferrals },
      {
        onSuccess: () => {
          toast.success(
            `Referral rewards ${updatedReferrals.enabled ? "enabled" : "disabled"}`,
          );
        },
      },
    );
  };

  const updateReferralTableData = (referrals: ReferralsType) => {
    let eventType = REFERRAL_SELECTION.both;
    let eventText = "Referrer & Referee";

    if (referrals.referrer_reward === 0 && referrals.referee_reward > 0) {
      eventType = REFERRAL_SELECTION.refereeOnly;
      eventText = "Referee only";
    } else if (
      referrals.referrer_reward > 0 &&
      referrals.referee_reward === 0
    ) {
      eventType = REFERRAL_SELECTION.referrerOnly;
      eventText = "Referrer only";
    }

    const tableData: ReferralTableType[] = [
      {
        key: "referral",
        event: eventText,
        no_of_points_referrer: referrals?.referrer_reward?.toString() || "-",
        no_of_points_referee: referrals?.referee_reward?.toString() || "-",
        active: (
          <Switch
            isDisabled={!updateRewardsPermissions}
            defaultSelected={referrals.enabled}
            onValueChange={(value) => toggleReferral(value)}
          />
        ),
        edit: (
          <Link
            className="cursor-pointer text-sm"
            onClick={() =>
              controller.openModal({
                referrer_reward: referrals.referrer_reward.toString(),
                referee_reward: referrals.referee_reward.toString(),
                selected_option: eventType,
              })
            }
          >
            Edit
          </Link>
        ),
      },
    ];

    setReferralTableData(tableData);
  };

  useEffect(() => {
    updateReferralTableData(store?.referrals ?? initialReferralsData);
  }, [store]);

  if (isLoading) {
    return skeleton.list();
  }

  return (
    <>
      <Accordion
        baseClass="bg-white rounded-[0.75rem] p-0 m-0"
        title={"Referral"}
        textValue="Referral"
      >
        <div className="flex size-full flex-col gap-3  rounded-xl ">
          <h4 className="py-2 text-sm">
            Award points when a user successfully refers a friend. Additionally,
            points may be granted to the referee upon downloading the app and
            completing the checkout process.
          </h4>
          <div className="pt-2 md:pt-0">
            <div className={"py-2"}>
              <Table
                removeWrapper
                className="overflow-x-auto"
                columns={ReferralTableColumns}
                rows={referralTableData}
                isLoading={
                  isPlaceholderData || isLoading || updateStore.isPending
                }
              />
            </div>
          </div>
        </div>
      </Accordion>

      {controller.isOpen && (
        <ReferralEventModal
          controller={controller}
          onSave={handleStoreUpdate}
          isLoading={updateStore.isPending}
        />
      )}
    </>
  );
};

export default ReferralSettings;
