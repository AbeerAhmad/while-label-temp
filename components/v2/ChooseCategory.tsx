import classNames from "classnames";
import React, { useState } from "react";

import { DEBOUNCE_TIME } from "@/config/constants";
import useGetCategories from "@/hooks/queries/categories/useGetCategories";
import useDebounce from "@/hooks/useDebounce";

import Checkbox from "./Checkbox";
import Radio from "./Radio";
import RadioGroup from "./RadioGroup";
import RenderEach from "./RenderEach";
import SearchBar from "./SearchBar";
interface Props {
  title?: string;
  error: string;
  selectedCategory: string | string[];
  onSelect: (category: string | string[]) => void;
  multiple?: boolean;
  categoryDataCy?: string;
  disabledIds?: string[];
}
export default function ChooseCategory({
  title = "Assign categories",
  error,
  selectedCategory,
  onSelect,
  multiple,
  disabledIds = [],
  categoryDataCy = "category",
}: Props) {
  const [searchCategory, setSearchCategory] = useState("");
  const debouncedCategorySearch = useDebounce(searchCategory, DEBOUNCE_TIME);
  const { data, isLoading: categoryLoading } = useGetCategories({
    searchQuery: debouncedCategorySearch,
  });
  const categories = data?.categories || [];
  return (
    <div className="w-full">
      <h3 className="my-4 font-medium">{title}</h3>
      <SearchBar
        placeholder="Search category"
        setActionButton={() => {
          setSearchCategory("");
        }}
        showActionButton={false}
        handler={setSearchCategory}
      />
      <div className="mt-5">
        {error !== "" && <p className="mt-1 pl-1 text-[#F31260]">{error}</p>}
        {multiple ? (
          <>
            <div
              className={classNames("flex gap-2", {
                hidden: !categories?.length,
              })}
            >
              <Checkbox
                isSelected={selectedCategory?.length === categories?.length}
                onValueChange={() => {
                  if (categories?.length === selectedCategory?.length) {
                    onSelect([]);
                  } else {
                    const allIds = categories?.map((item) => item?.category_id);
                    onSelect(allIds);
                  }
                }}
                data-cy={`${categoryDataCy}_all`}
              />
              <p>All categories</p>
            </div>
            <RenderEach
              of={categories}
              render={(item, index) => {
                const categoriesId = (selectedCategory as string[]) || [];
                const isSelected = categoriesId?.includes(item?.category_id);
                return (
                  <div className="flex gap-2">
                    <Checkbox
                      isSelected={isSelected}
                      onValueChange={() => {
                        if (isSelected) {
                          onSelect(
                            categoriesId?.filter(
                              (id) => id !== item?.category_id,
                            ),
                          );
                        } else {
                          onSelect([...categoriesId, item?.category_id]);
                        }
                      }}
                      data-cy={`${categoryDataCy}_${index}`}
                    />
                    <p>{item?.name}</p>
                  </div>
                );
              }}
            />
          </>
        ) : (
          <RadioGroup
            value={selectedCategory as string}
            onValueChange={onSelect}
            isDisabled={false}
          >
            <RenderEach
              of={categories}
              loading={categoryLoading}
              render={(item) => {
                const isDisabled = disabledIds?.includes(item?.category_id);
                return (
                  <Radio
                    value={item?.category_id}
                    labelClass="font-sm"
                    description=""
                    wrapperClass="mt-0"
                    isDisabled={isDisabled}
                  >
                    <p>{item?.name}</p>
                  </Radio>
                );
              }}
            />
          </RadioGroup>
        )}
      </div>
    </div>
  );
}
