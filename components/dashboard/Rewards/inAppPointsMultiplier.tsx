import { Divider, Link } from "@nextui-org/react";
import React, { FC, useState } from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import InfoBanner from "@/components/v2/InfoBanner";
import Select from "@/components/v2/Select";
import Switch from "@/components/v2/Switch";
import { SQUARE_LOYALTY_PROGRAM_URL } from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { InAppPointsMultipleType } from "@/types/Store";
import { getFromLocalStorage } from "@/utils";

const defaultValue: InAppPointsMultipleType = {
  enabled: false,
  multiplier: 2,
};

const multiplierOptions = [
  { key: "2", value: "2x", label: "2x" },
  { key: "3", value: "3x", label: "3x" },
  { key: "4", value: "4x", label: "4x" },
  { key: "5", value: "5x", label: "5x" },
  { key: "6", value: "6x", label: "6x" },
  { key: "7", value: "7x", label: "7x" },
  { key: "8", value: "8x", label: "8x" },
  { key: "9", value: "9x", label: "9x" },
  { key: "10", value: "10x", label: "10x" },
];

const InAppPointsMultiplier: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store, isLoading } = useGetActiveStore();

  const [pointsMultiplier, setPointsMultiplier] = useState(
    store?.points_multiplier ?? defaultValue,
  );

  const updateStore = useUpdateStore();
  const toast = useToast();
  const skeleton = useSkeleton();
  const { hasPermission } = usePermissions(user);
  const updateRewardsPermissions = hasPermission("rewards:update");

  const handleSubmit = () => {
    if (!updateRewardsPermissions) {
      toast.error("Insufficient permission to update in-app points multiplier");
      return;
    }
    updateStore.mutate(
      { points_multiplier: pointsMultiplier },
      {
        onSuccess: () => {
          toast.success("In-app points multiplier updated successfully");
        },
      },
    );
  };

  if (isLoading) {
    return skeleton.list();
  }

  return (
    <>
      <Accordion
        baseClass="bg-white rounded-[0.75rem] p-0 m-0"
        title={"In-App Points Multiplier"}
        showOpenAccordion={false}
        textValue="In-App Points Multiplier"
      >
        <div className="flex size-full flex-col gap-3 rounded-xl ">
          <div className="flex w-full items-center justify-between">
            <h4 className="py-2 text-sm">
              Boost customer loyalty by multiplying the points earned for orders
              placed through your app.
            </h4>
            <Switch
              isSelected={pointsMultiplier.enabled}
              onValueChange={(value) => {
                setPointsMultiplier({
                  ...pointsMultiplier,
                  enabled: value,
                });
              }}
              isDisabled={!updateRewardsPermissions}
            />
          </div>
          <div>
            <InfoBanner
              message={
                <span>
                  This multiplier is applied to the base points you&apos;ve set
                  in your{" "}
                  <Link
                    href={SQUARE_LOYALTY_PROGRAM_URL}
                    target="_blank"
                    className="text-sm underline underline-offset-2"
                  >
                    Square dashboard.
                  </Link>
                </span>
              }
              filled
              className="min-h-[58px] bg-[#EBF9FC] p-2 shadow-none"
            />
          </div>
          {pointsMultiplier.enabled && (
            <div className="pb-2 pt-4 md:pt-0">
              <Select
                id="multiplier"
                disallowEmptySelection
                data={multiplierOptions}
                placeholder="Select multiplier"
                onChange={(e) =>
                  setPointsMultiplier({
                    ...pointsMultiplier,
                    multiplier: Number(e.target.value),
                  })
                }
                label={"Multiply by"}
                showScrollIndicators
                description={`For example, entering '2x' will double the base points.`}
                selectedKeys={[pointsMultiplier.multiplier?.toString()]}
                isDisabled={!updateRewardsPermissions}
              />
            </div>
          )}
          <Divider />
          <div className="py-1">
            <Button
              isDisabled={updateStore.isPending || !updateRewardsPermissions}
              isLoading={updateStore.isPending}
              onClick={handleSubmit}
            >
              Save
            </Button>
          </div>
        </div>
      </Accordion>
    </>
  );
};

export default InAppPointsMultiplier;
