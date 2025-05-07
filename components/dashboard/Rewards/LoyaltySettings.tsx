import Link from "next/link";
import type { FC } from "react";
import React, { ChangeEvent, useEffect, useState } from "react";
import { LoyaltyProgram } from "square";

import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import {
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  SQUARE_LOYALTY_PROGRAM_URL,
  UPLOAD_TYPES,
} from "../../../config/constants";
import sessionConfig from "../../../config/session";
import useFileUpload from "../../../hooks/useFileUpload";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import InfoBanner from "../../InfoBanner";
import Accordion from "../../v2/Accordion";
import Button from "../../v2/Button";
import FileUploadInput from "../../v2/FileUploadInput";
import Input from "../../v2/Input";

const LoyaltySettings: FC<{
  loyaltyProgram: LoyaltyProgram;
}> = ({ loyaltyProgram }) => {
  const { data: store } = useGetActiveStore();

  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [iconUrl, setIconUrl] = useState(store?.rewards?.icon);
  const [terminology, setTerminology] = useState(store?.rewards?.terminology);
  const [loading, setLoading] = useState(false);

  const toast = useToast();

  const updateStore = useUpdateStore();
  const { hasPermission } = usePermissions(user);

  const updateRewardsPermissions = hasPermission("rewards:update");

  const upload = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.REWARD_CARD_DIMENSION,
  });

  useEffect(() => {
    upload.clear();
  }, [iconUrl]);

  useEffect(() => {
    if (loyaltyProgram) {
      setTerminology(loyaltyProgram?.terminology?.other);
    }
  }, [loyaltyProgram]);

  const updateStoreHandler = () => {
    if (!updateRewardsPermissions) {
      toast.error(
        "Insufficient permission to update a loyalty program settings",
      );
      return;
    }
    setLoading(true);
    updateStore.mutate(
      {
        rewards: { icon: iconUrl, terminology },
      },
      {
        onSuccess: (data) => {
          setIconUrl(data?.rewards?.icon);
          toast.success("Successfully updated");
        },
        onSettled: () => {
          setLoading(false);
        },
      },
    );
  };

  if (!terminology) {
    return (
      <div>
        <InfoBanner
          message={
            <p>
              Store does not have loyalty setup, In order to create or update an
              existing loyalty program visit your{" "}
              <Link
                href={SQUARE_LOYALTY_PROGRAM_URL}
                target="_blank"
                className="text-sm underline underline-offset-2"
              >
                Square dashboard.
              </Link>
            </p>
          }
          className="h-[58px] bg-pd-blue-100 p-5"
        />
      </div>
    );
  }

  return (
    <Accordion
      baseClass="bg-white rounded-[0.75rem] p-0 m-0"
      title="Terminology & icon"
      textValue="Terminology & icon"
      showOpenAccordion={false}
    >
      <div className="">
        <div className="flex flex-col gap-2">
          <div className="mb-1 gap-2">
            <div>
              <div className="mb-2 w-full">
                <div className="pt-8">
                  Use an icon to represent your reward terminology
                </div>
                <br></br>
                <span className="pt-2">Terminology</span>
                <Input
                  className="!w-full !text-[#8C9196]"
                  type="text"
                  isDisabled={true}
                  value={terminology}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setTerminology(e.target.value);
                  }}
                />
              </div>
              <p className="text-pd-gray-550">
                In order to create or update an existing loyalty program visit
                your{" "}
                <Link
                  href={SQUARE_LOYALTY_PROGRAM_URL}
                  target="_blank"
                  className="text-sm underline underline-offset-2"
                >
                  Square dashboard.
                </Link>
              </p>
            </div>
          </div>
          <div className="w-full">
            <span className="mb-1">Custom icon</span>
            <div className="my-2">
              <FileUploadInput
                store_id={store?.store_id}
                showChangeImage={true}
                dimension={IMAGE_DIMENSIONS.REWARD_CARD_DIMENSION}
                type={UPLOAD_TYPES.REWARDS_ICON}
                upload={upload}
                handleChange={setIconUrl}
                value={iconUrl ?? ""}
                reward_terminology={terminology}
                isDisabled={!updateRewardsPermissions}
              />
            </div>
          </div>
          <div>
            <Button
              className=""
              onClick={() => {
                upload.clear();
                updateStoreHandler();
              }}
              isLoading={loading}
              isDisabled={
                !iconUrl || !terminology || loading || !updateRewardsPermissions
              }
            >
              <span>Save</span>
            </Button>
          </div>
        </div>
      </div>
    </Accordion>
  );
};

export default LoyaltySettings;
