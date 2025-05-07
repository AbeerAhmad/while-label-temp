import React, { useState } from "react";

import { DEBOUNCE_TIME } from "@/config/constants";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useDebounce from "@/hooks/useDebounce";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";

import Checkbox from "./Checkbox";
import RenderEach from "./RenderEach";
import SearchBar from "./SearchBar";
interface Props {
  title?: string;
  error: string;
  selectedLocations: string[];
  disabledIds?: string[];
  allDisabled?: boolean;
  onSelect: (locationIds: string[]) => void;
  locationDataCy?: string;
  locationIdKey?: "location_id" | "external_location_id";
}
export default function SelectLocations({
  title = "Locations",
  error,
  selectedLocations,
  onSelect,
  disabledIds = [],
  allDisabled,
  locationDataCy = "location",
  locationIdKey = "location_id",
}: Props) {
  const [searchLocation, setSearchLocation] = useState("");
  const debouncedLocationSearch = useDebounce(searchLocation, DEBOUNCE_TIME);
  const { data: locationList } = useGetLocations(debouncedLocationSearch);
  const locations = useFilteredLocations(locationList?.locations) || [];
  const showAllLocationsOption =
    locations.length === locationList?.locations.length &&
    locationList?.locations.length === locationList.total;

  const isAllBtnDisabled = allDisabled || disabledIds?.length > 0;
  return (
    <div className="w-full">
      <h3 className="my-4 font-medium">{title}</h3>
      <SearchBar
        placeholder="Search locations"
        setActionButton={() => {
          setSearchLocation("");
        }}
        showActionButton={false}
        handler={setSearchLocation}
      />
      <div className="mt-5 flex flex-col gap-1">
        {error !== "" && <p className="mt-1 pl-1 text-[#F31260]">{error}</p>}
        {showAllLocationsOption && (
          <div className="flex gap-2">
            <Checkbox
              isSelected={selectedLocations?.length === locations?.length}
              isDisabled={isAllBtnDisabled}
              onValueChange={() => {
                if (selectedLocations?.length === locations?.length) {
                  onSelect([]);
                } else {
                  const allIds = locations?.map(
                    (item) => item?.[locationIdKey],
                  );
                  onSelect(allIds);
                }
              }}
              data-cy={`${locationDataCy}_all`}
            >
              <p className={`${isAllBtnDisabled ? "opacity-50" : ""}`}>
                All locations
              </p>
            </Checkbox>
          </div>
        )}
        <RenderEach
          of={locations}
          render={(item, index) => {
            const locationIds = selectedLocations || [];
            const isSelected = locationIds?.includes(item?.[locationIdKey]);
            const isDisabled = allDisabled
              ? allDisabled
              : disabledIds?.includes(item?.[locationIdKey]);
            return (
              <div className="flex gap-2">
                <Checkbox
                  isSelected={isSelected}
                  isDisabled={isDisabled}
                  onValueChange={() => {
                    if (isSelected) {
                      onSelect(
                        locationIds?.filter(
                          (id) => id !== item?.[locationIdKey],
                        ),
                      );
                    } else {
                      onSelect([...locationIds, item?.[locationIdKey]]);
                    }
                  }}
                  data-cy={`${locationDataCy}_${index}`}
                >
                  <p className={`${isDisabled ? "opacity-50" : ""}`}>
                    {item?.name}
                  </p>
                </Checkbox>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}
