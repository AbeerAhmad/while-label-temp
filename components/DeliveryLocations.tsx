import React from "react";

import { ClientLocationHours, DeliveryHours } from "../types/Location";
import TimeScheduleForm from "./forms/TimeScheduleForm";
import Checkbox from "./v2/Checkbox";

type DeliveryLocationsProps = {
  times?: DeliveryHours[];
  setDeliveryHours: React.Dispatch<React.SetStateAction<ClientLocationHours[]>>;
  sameHours: boolean;
  setSameHours: React.Dispatch<React.SetStateAction<boolean>>;
  deliveryEnabled: boolean;
  disableInput?: boolean;
};

const DeliveryLocations = ({
  setDeliveryHours,
  sameHours,
  setSameHours,
  deliveryEnabled,
  times,
  disableInput,
}: DeliveryLocationsProps) => {
  return (
    <div className="flex flex-col gap-3">
      {deliveryEnabled && (
        <Checkbox
          isSelected={sameHours}
          isDisabled={disableInput}
          onValueChange={(value) => {
            setSameHours(value);
          }}
        >
          Use same pickup hours
        </Checkbox>
      )}

      {!sameHours && deliveryEnabled && (
        <TimeScheduleForm
          times={times}
          handleTimesChange={setDeliveryHours}
          disableInput={disableInput}
        />
      )}
    </div>
  );
};

export default DeliveryLocations;
