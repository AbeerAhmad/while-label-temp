import { Action, useRegisterActions } from "kbar";
import { useEffect, useState } from "react";

import { Location } from "@/types";

import useCreateBusyMode from "../mutations/prepTime/useCreateBusyMode";
import useGetLocations from "../queries/locations/useGetLocations";
import useToast from "./useToast";

const PREP_TIME_OPTIONS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];

const BUSY_MODE_ACTIONS: Action[] = [
  {
    id: "busyMode",
    name: "Turn on busy mode",
    subtitle:
      "Add a busy time when you experience high activity and need to schedule the preparation time for incoming orders within a specific timeframe.",
    keywords: "busy mode",
    section: "Busy Mode",
  },
];

const BUSY_MODE_DURATIONS: Action[] = PREP_TIME_OPTIONS.map((prepTime) => ({
  id: `busyModePrepTime${prepTime}`,
  name: `Prep time: ${prepTime} minutes`,
  keywords: `${prepTime}`,
  section: "",
  parent: "busyMode",
}));

export default function useKbarBusyModeActions() {
  const { data } = useGetLocations();
  const createBusyMode = useCreateBusyMode();
  const toast = useToast();

  const [myActions, setMyActions] = useState<Action[]>([]);

  const generateLocationsActions = (locations: Location[]): Action[] => {
    return locations
      .map((location) =>
        BUSY_MODE_DURATIONS.map((action) => ({
          id: `${location.name}${action.name}`,
          name: location.name,
          section: "",
          perform: () => {
            createBusyMode.mutate(
              {
                prep_time_in_minutes: Number(action.keywords),
                location_ids: [location.location_id],
              },
              {
                onSuccess() {
                  toast.success(
                    `Busy mode created for location: ${location.name} `,
                  );
                },
              },
            );
          },
          parent: action.id,
        })),
      )
      .flat();
  };

  useEffect(() => {
    const locationsActions = generateLocationsActions(data?.locations ?? []);
    setMyActions([
      ...BUSY_MODE_ACTIONS,
      ...BUSY_MODE_DURATIONS,
      ...locationsActions,
    ]);
  }, [data]);

  useRegisterActions(myActions, [myActions]);
}
