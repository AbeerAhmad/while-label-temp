// hooks/useFilteredLocations.ts
import { useMemo } from "react";

import { USER_ACCESS_LEVEL, USER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import { Location, User } from "@/types";
import { getFromLocalStorage } from "@/utils";

export const useFilteredLocations = (locations: Location[] | undefined) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const filteredLocations = useMemo(() => {
    if (!user || !locations) {
      return [];
    }

    if (user?.type === USER_TYPES.ADMIN) {
      return locations;
    }

    if (
      user?.access_level !== USER_ACCESS_LEVEL.MANAGER ||
      user?.permissions?.location?.all_locations
    ) {
      return locations;
    } else {
      const userLocationIds = user?.permissions?.location?.location_ids || [];
      return locations?.filter((location) =>
        userLocationIds.includes(location?.location_id),
      );
    }
  }, [user, locations]);

  return filteredLocations;
};
