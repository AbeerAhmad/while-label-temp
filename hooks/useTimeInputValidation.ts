import { ChangeEvent } from "react";

import { ClientLocationHours } from "../types/Location";
import {
  convertTime12to24,
  padWithZeroSeconds,
  validateClientHours,
} from "../utils/timeMask/timeFormatter";

export function useTimeInputValidation(
  event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  id: string,
  hours: { [key: string]: any }[],
): ClientLocationHours[] {
  const data = [...hours];
  const dataToBeEdited = data.find((obj) => obj.id === id);

  if (!dataToBeEdited) {
    return data as ClientLocationHours[];
  }

  dataToBeEdited[event.target.name] = event.target.value;
  const startTimeInPeriod = `${String(dataToBeEdited.start_time)} ${String(
    dataToBeEdited.start_time_period,
  )}`;
  const endTimeInPeriod = `${String(dataToBeEdited.end_time)} ${String(
    dataToBeEdited.end_time_period,
  )}`;
  const startTimeIn24Format = padWithZeroSeconds(
    convertTime12to24(startTimeInPeriod),
  )!;
  const endTimeIn24Format = padWithZeroSeconds(
    convertTime12to24(endTimeInPeriod),
  )!;

  if (
    (dataToBeEdited.start_time.length < 1 && dataToBeEdited.end_time < 1) ||
    (!startTimeIn24Format && !endTimeIn24Format)
  ) {
    return data as ClientLocationHours[];
  }

  dataToBeEdited.error = validateClientHours(id, hours);
  return data as ClientLocationHours[];
}
