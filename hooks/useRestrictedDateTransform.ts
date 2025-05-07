import { format } from "date-fns";
import { useMemo } from "react";

type Value = {
  restrict_all_locations: boolean;
  locations: string[];
};

type Data = {
  [key: string]: Value;
};

type TransformedData = {
  key: string;
  date: string;
  locations: string;
};

const useRestrictedDateTransform = (data: Data): TransformedData[] => {
  const currentYear = new Date().getFullYear();
  const transformedData = useMemo(() => {
    return Object.entries(data).map(([key, value]) => {
      const [month, day] = key.split("_").map(Number);
      const date = format(new Date(currentYear, month - 1, day), "d, MMMM");
      const locations = value.restrict_all_locations
        ? "All locations"
        : `${value.locations.length} location${
            value.locations.length > 1 ? "s" : ""
          }`;
      return {
        key,
        date,
        locations,
      };
    });
  }, [data]);

  return transformedData;
};

export default useRestrictedDateTransform;
