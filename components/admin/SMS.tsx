import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";

import useToast from "@/hooks/v2/useToast";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import { MONTHS_OF_THE_YEAR } from "../../config/constants";
import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import { Store } from "../../types";
import Select from "../v2/Select";

const SMS: React.FC = () => {
  const router = useRouter();
  const stores = getFromLocalStorage<Store[]>(sessionConfig.stores);
  const store = stores?.find((s) => s.store_id === router.query.store_id);
  const [smsCount, setSmsCount] = useState(0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const defaultPeriod = `${MONTHS_OF_THE_YEAR[currentMonth]} ${currentYear}`;
  const [selectedPeriod, setPeriod] = useState(defaultPeriod);

  const toast = useToast();

  // deep copy months of the year array
  const selectableMonths = [...MONTHS_OF_THE_YEAR];

  // select current month & the past two months from it
  selectableMonths.splice(currentMonth + 1, 9);

  const getSMSRecord = async () => {
    try {
      const [month, year] = selectedPeriod.split(" ");
      const monthIndex = MONTHS_OF_THE_YEAR.findIndex((m) => m === month);

      // always pass the integer equivalent of months instead of the string value
      // values are expected to be in increments of 1 (1-12) as opposed to index value (0-11)
      const monthInteger = `${monthIndex < 10 ? 0 : ""}${monthIndex + 1}`;
      const { data } = await serverApi.get(
        `/stores/${String(store?.store_id)}/sms-billing`,
        {
          params: {
            month: monthInteger,
            year,
          },
        },
      );

      setSmsCount(Number(data.no_of_sms));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  useEffect(() => {
    void getSMSRecord();
  }, []);

  useEffect(() => {
    void getSMSRecord();
  }, [selectedPeriod]);

  return (
    <div>
      <div className="flex w-[355px] flex-col gap-6 rounded-lg border border-gray-300 p-6">
        <div className="flex justify-between">
          <Select
            data={selectableMonths.map((m) => {
              const value = `${m} ${
                MONTHS_OF_THE_YEAR.findIndex((month) => month === m) < 1
                  ? currentYear
                  : currentYear - 1
              }`;
              return {
                key: value,
                label: value,
                value: value,
              };
            })}
            label="No of SMS"
            placeholder="Select a month"
            selectedKeys={[selectedPeriod]}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </div>

        <hr />

        <div>
          <span className="text-2xl font-semibold">{smsCount}</span>
        </div>
      </div>
    </div>
  );
};

export default SMS;
