import { Divider } from "@nextui-org/react";
import React, { ChangeEvent, FC } from "react";

import { Location } from "@/types";

import Card from "../../v2/Card";
import InfoBanner from "../../v2/InfoBanner";
import Input from "../../v2/Input";

type LocationInformationType = {
  location: Location | null;
  locationName: string;
  phone: string;
  setLocationName: (value: string) => void;
  setLocationPhone: (value: string) => void;
};
const LocationInformation: FC<LocationInformationType> = ({
  locationName,
  location,
  phone,
  setLocationName,
  setLocationPhone,
}) => {
  return (
    <Card
      bodyClass="p-0"
      headerClass="p-4 text-2xl  font-medium"
      cardHeader={"Location information"}
      footerClass="p-0"
    >
      <Divider />
      <div className="flex flex-col gap-4 px-4 py-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col items-center gap-2 md:flex-row">
            <Input
              name={`name`}
              id={`name`}
              label="Name"
              value={locationName}
              placeholder="Location name"
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setLocationName(e.target.value);
              }}
            />
            <Input
              name="phone"
              id="phone"
              label="Phone"
              value={phone}
              placeholder="Location phone number"
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setLocationPhone(e.target.value);
              }}
            />
            <Input
              name={`nickname`}
              id={`nickname`}
              isDisabled
              label="Nickname"
              value={location?.name}
              placeholder="Location nickname"
            />
          </div>
          <div className="flex flex-col items-center gap-2 md:flex-row">
            <Input
              name={`address`}
              id={`address`}
              isDisabled
              label="Address"
              value={location?.address?.addressLine1}
              placeholder="Location address"
            />
            <Input
              name={`city-state`}
              id={`city-state`}
              isDisabled
              label="City/State"
              value={`${location?.address?.locality ?? ""}, ${
                location?.address?.administrativeDistrictLevel1 ?? ""
              }`}
              placeholder="Location city/state"
            />
          </div>
        </div>
        <Input
          name={`timezone`}
          id={`timezone`}
          label="Timezone"
          isDisabled={true}
          isReadOnly={true}
          value={location?.timezone ?? ""}
          placeholder="Location name"
        />
        <InfoBanner
          message="To modify your timezone, navigate to your Square dashboard."
          filled
        />
      </div>
    </Card>
  );
};

export default LocationInformation;
