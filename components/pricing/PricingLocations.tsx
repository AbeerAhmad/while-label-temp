import { Link } from "@nextui-org/react";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import { PLAN_PRICING, PLAN_TYPE } from "@/config/constants";
import { Location, PlanType } from "@/types";
import { ModalHook } from "@/types/UseModal";

import Modal from "../v2/Modal";
import SearchBar from "../v2/SearchBar";
import Switch from "../v2/Switch";

type Props = {
  locationSelectionController: ModalHook<{
    plan: PlanType;
  }>;
  callback: (data: PlanType) => void;
  locations: Location[];
  setSearchText?: React.Dispatch<React.SetStateAction<string>>;
};

const PricingLocations: FC<Props> = ({
  locationSelectionController,
  callback,
  locations,
  setSearchText,
}) => {
  const [pricingPlan, setPricingPlan] = useState<PlanType>();

  const locationPrice =
    pricingPlan?.type === PLAN_TYPE.PRO
      ? PLAN_PRICING.pro_location_price
      : PLAN_PRICING.starter_location_price;

  useEffect(() => {
    if (locationSelectionController.modalData?.plan)
      setPricingPlan(locationSelectionController.modalData?.plan);
  }, [locationSelectionController.modalData]);

  const turnOnAllLocations = () => {
    if (pricingPlan) {
      const allLocationIds = locations.map((value) => value.location_id);
      // Determine the base price based on the plan type
      const basePrice =
        pricingPlan.type === PLAN_TYPE.PRO
          ? PLAN_PRICING.pro
          : PLAN_PRICING.starter;

      const extraLocations =
        allLocationIds?.length > 1 ? allLocationIds?.length - 1 : 0;

      // Calculate the updated price
      const updatedPrice = basePrice + extraLocations * locationPrice;

      const updatedPlan = {
        ...pricingPlan,
        price: updatedPrice,
        locations: allLocationIds,
      };

      setPricingPlan(updatedPlan);
      callback(updatedPlan);
    }
  };

  return (
    <Modal
      onOpen={locationSelectionController.openModal}
      isOpen={locationSelectionController.isOpen}
      onOpenChange={locationSelectionController.onOpenChange}
      onClose={locationSelectionController.closeModal}
      scrollBehavior="inside"
      showFooterDivider
      size="2xl"
      placement="center"
      bodyClass="sm:px-6 px-0"
      baseClass={"sm:m-0 overflow-y-auto  max-h-[72dvh] m-0 "}
      showOpenButton={false}
      title={
        <div>
          <div className="flex items-center gap-2">
            <h1>Add more locations</h1>
          </div>
        </div>
      }
      showSuccessButton
      successButtonLabel="Save"
      handleSubmit={locationSelectionController.closeModal}
    >
      <div className="size-full justify-center px-4 pt-4 md:px-0">
        <SearchBar
          handler={(val) => setSearchText?.(val)}
          placeholder="Search locations"
          showSearchIcon
        />
        <Link
          onClick={turnOnAllLocations}
          className="cursor-pointer text-sm text-pd-blue-500  underline underline-offset-2"
        >
          Turn on all locations
        </Link>

        <div className="flex flex-col gap-2">
          {locations.map((location, index) => {
            return (
              <div key={index} className="">
                <div className="flex w-full justify-between p-2">
                  <div className="w-full pr-10">
                    <h1 className="text-sm font-medium">{location?.name}</h1>
                    <h1 className="text-xs font-normal text-[#5F6061]">
                      {location?.address?.addressLine1}
                    </h1>
                  </div>
                  <Switch
                    size="sm"
                    isSelected={pricingPlan?.locations.includes(
                      location.location_id,
                    )}
                    isDisabled={
                      pricingPlan?.locations.includes(location.location_id) &&
                      pricingPlan.locations?.length === 1
                    }
                    onValueChange={(value) => {
                      if (pricingPlan) {
                        const data = {
                          type: pricingPlan?.type,
                          price: value
                            ? pricingPlan?.price + locationPrice
                            : pricingPlan?.price - locationPrice,
                          locations: value
                            ? [...pricingPlan.locations, location.location_id]
                            : pricingPlan?.locations.filter(
                                (id) => id !== location.location_id,
                              ),
                        };
                        callback(data);
                        setPricingPlan(data);
                      }
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

export default PricingLocations;
