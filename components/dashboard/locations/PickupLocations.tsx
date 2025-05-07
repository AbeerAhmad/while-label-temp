import React from "react";

import { ClientLocationHours, DeliveryHours } from "../../../types/Location";
import TimeScheduleForm from "../../forms/TimeScheduleForm";

type PickupLocationsProps = {
  times?: DeliveryHours[];
  setPickupHours: React.Dispatch<React.SetStateAction<ClientLocationHours[]>>;
  pickupEnabled: boolean;
  disableInput?: boolean;
};

const PickupLocations = ({
  times,
  setPickupHours,
  pickupEnabled,
  disableInput,
}: PickupLocationsProps) => {
  return (
    <div>
      {pickupEnabled && (
        <TimeScheduleForm
          times={times}
          handleTimesChange={setPickupHours}
          disableInput={disableInput}
        />
      )}
    </div>
  );
};

export default PickupLocations;
