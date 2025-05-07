import React, { useState } from "react";

import FilterableSelect from "@/components/v2/FilterableSelect";
import { useGetAllSubscriptionPlans } from "@/hooks/queries/subscriptionPlans/useSubscriptionPlansQuery";
import { SubscriptionPlan } from "@/types/SubscriptionPlan";
type Props = {
  onSelect: (plan: SubscriptionPlan) => void;
  subscription_plan_id: string;
  errorMessage: string | null;
};
export default function SelectPostSubscriptionPlan({
  subscription_plan_id,
  onSelect,
  errorMessage,
}: Props) {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetAllSubscriptionPlans(0, "all_status");
  const plansList = data?.subscription_plans ?? [];
  if (isLoading) return <div>Loading...</div>;
  const filterBySearch = (item: SubscriptionPlan) => {
    if (search === "") return true;
    return item.data.name.toLowerCase().includes(search.toLowerCase());
  };
  return (
    <div className="items-edit-modal-categories w-full">
      <FilterableSelect
        useSelectStyle
        data={plansList?.filter(filterBySearch).map((item) => ({
          value: item?.data.name,
          label: item?.data.name,
          key: item?.subscription_plan_id,
        }))}
        selectStyleLabel={"Select subscription plan"}
        buttonLabel={"Select subscription plan"}
        aria-label="Select subscription plan"
        triggerScaleOnOpen={false}
        disallowEmptySelection={true}
        placement="bottom"
        selectionMode="single"
        listboxItemIcon={""}
        showStartContent={false}
        listBoxClass="!mx-0 pt-1"
        defaultSelectedKeys={subscription_plan_id ? [subscription_plan_id] : []}
        setSearchValue={(value) => setSearch(value)}
        containerPadding={0}
        onSelectionChange={(keys: string[]) => {
          const planId = keys[0];
          const subscriptionPlan = plansList?.find(
            (item) => item.subscription_plan_id === planId,
          );
          if (subscriptionPlan) {
            onSelect(subscriptionPlan);
          }
        }}
        closeOnSelect
      />
      {errorMessage && <p className="text-red-500">{errorMessage}</p>}
    </div>
  );
}
