import React from "react";

import FilterableSelect from "@/components/v2/FilterableSelect";
import { APP_PAGES } from "@/config/constants";
import { PageType } from "@/types/Posts";
type Props = {
  onSelect: (page: PageType) => void;
  page_id: string;
  errorMessage: string | null;
};
export default function SelectPostAppPage({
  page_id,
  onSelect,
  errorMessage,
}: Props) {
  return (
    <div className="items-edit-modal-categories w-full">
      <FilterableSelect
        useSelectStyle
        data={APP_PAGES}
        selectStyleLabel={"Select page"}
        buttonLabel={"Select page"}
        aria-label="Select page"
        triggerScaleOnOpen={false}
        disallowEmptySelection={true}
        placement="bottom"
        selectionMode="single"
        listboxItemIcon={""}
        listBoxClass="!mx-0 pt-1"
        defaultSelectedKeys={page_id ? [page_id] : []}
        containerPadding={0}
        onSelectionChange={(keys: string[]) => {
          const pageId = keys[0];
          const page = APP_PAGES?.find((item) => item.key === pageId);
          if (page) {
            onSelect(page);
          }
        }}
        showStartContent={false}
        closeOnSelect
      />
      {errorMessage && <p className="text-red-500">{errorMessage}</p>}
    </div>
  );
}
