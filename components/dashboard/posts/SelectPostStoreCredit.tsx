import React, { useState } from "react";

import FilterableSelect from "@/components/v2/FilterableSelect";
import { useGetAllStoreCreditPlans } from "@/hooks/queries/storeCredit/useStoreCreditQuery";
import { Plan } from "@/types/Plan";
type Props = {
  onSelect: (plan: Plan) => void;
  plan_id: string;
  errorMessage: string | null;
};
export default function SelectPostStoreCredit({
  plan_id,
  onSelect,
  errorMessage,
}: Props) {
  const [search, setSearch] = useState("");
  const { data: plans, isLoading } = useGetAllStoreCreditPlans();
  const plansList = plans ?? [];
  if (isLoading) return <div>Loading...</div>;
  const filterBySearch = (item: Plan) => {
    if (search === "") return true;
    return item.name.toLowerCase().includes(search.toLowerCase());
  };

  return (
    <div className="items-edit-modal-categories w-full">
      <FilterableSelect
        useSelectStyle
        data={plansList?.filter(filterBySearch).map((item) => ({
          value: item?.name,
          label: item?.name,
          key: item?.plan_id,
        }))}
        selectStyleLabel={"Select plan"}
        buttonLabel={"Select plan"}
        aria-label="Select plan"
        triggerScaleOnOpen={false}
        disallowEmptySelection={true}
        placement="bottom"
        selectionMode="single"
        listboxItemIcon={""}
        showStartContent={false}
        listBoxClass="!mx-0 pt-1"
        defaultSelectedKeys={plan_id ? [plan_id] : []}
        setSearchValue={(value) => setSearch(value)}
        containerPadding={0}
        onSelectionChange={(keys: string[]) => {
          const planId = keys[0];
          const plan = plansList?.find((item) => item.plan_id === planId);
          if (plan) {
            onSelect(plan);
          }
        }}
        closeOnSelect
      />
      {errorMessage && <p className="text-red-500">{errorMessage}</p>}
    </div>
  );
}
