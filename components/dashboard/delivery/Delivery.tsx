import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import React, { FC, ReactElement, useState } from "react";

import PageHeader from "@/components/PageHeader";
import Logo from "@/components/v2/Logo";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import { FEATURE_FLAGS } from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import usePermissions from "@/hooks/v2/usePermissions";
import { User } from "@/types";
import { DeliveryType } from "@/types/Store";
import { getFromLocalStorage } from "@/utils";

import FeatureToggle from "../../FeatureToggle";
import CustomDelivery from "./CustomDelivery";
import DoordashDelivery from "./DoordashDelivery";
import UberDelivery from "./UberDelivery";

const Delivery: FC = (): ReactElement => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const { hasPermission } = usePermissions(user);
  const updateDeliveryFeePermission = hasPermission("fees&Tips:update");
  const [deliveryType, setDeliveryType] = useState(
    store?.delivery.type ?? "doordash",
  );

  return (
    <div className="bg-white p-4">
      <PageHeader content="Delivery" className="mb-5" />
      <FeatureToggle
        displayFeatureName="delivery"
        featureFlag={FEATURE_FLAGS.Delivery}
        permissionKey="featureFlag:update"
      />
      <div className="w-full py-5 sm:px-2">
        <RadioGroup
          value={deliveryType}
          onValueChange={(value) => {
            setDeliveryType(value as DeliveryType);
          }}
          isDisabled={!updateDeliveryFeePermission}
        >
          <div className="flex w-full flex-col items-center gap-8 lg:flex-row">
            <Radio
              wrapperClass=""
              baseClass="item-center"
              className="h-24 w-full max-w-full rounded-lg border border-pd-gray-300 data-[selected=true]:border-2 data-[selected=true]:border-primary"
              value={"doordash"}
              labelClass="font-medium"
              isDisabled={!updateDeliveryFeePermission}
              description=""
            >
              <div className="ml-3 flex items-center gap-5">
                <Image
                  className="max-w-12"
                  width={51}
                  height={51}
                  src={`/svg/doordashLogo.svg`}
                  alt="item"
                  as={NextImage}
                />
                <p>DoorDash</p>
              </div>
            </Radio>
            {!!store?.features_flag?.uber_eats && (
              <Radio
                wrapperClass=""
                baseClass="item-center"
                className="h-24 w-full max-w-full  rounded-lg border border-pd-gray-300 data-[selected=true]:border-2 data-[selected=true]:border-primary"
                value={"uber"}
                labelClass="font-medium"
                isDisabled={!updateDeliveryFeePermission}
                description=""
              >
                <div className="ml-3 flex items-center gap-5">
                  <Image
                    className="max-w-12"
                    width={51}
                    height={51}
                    src={`/svg/uberEatsLogo.svg`}
                    alt="item"
                    as={NextImage}
                  />
                  <p> Uber Eats</p>
                </div>
              </Radio>
            )}
            <Radio
              wrapperClass=""
              baseClass="item-center"
              className="h-24 w-full max-w-full  rounded-lg border border-pd-gray-300 data-[selected=true]:border-2 data-[selected=true]:border-primary"
              value={"custom"}
              labelClass="font-medium"
              isDisabled={!updateDeliveryFeePermission}
              description=""
            >
              <div className="ml-3 flex items-center gap-5">
                <Logo
                  imageClassName="max-w-[3rem]"
                  width={51}
                  height={51}
                  className="w-[50px]"
                />
                <p> In-House Delivery</p>
              </div>
            </Radio>
          </div>
        </RadioGroup>
      </div>

      {deliveryType === "doordash" && <DoordashDelivery />}
      {deliveryType === "uber" && <UberDelivery />}
      {deliveryType === "custom" && <CustomDelivery />}
    </div>
  );
};

export default Delivery;
