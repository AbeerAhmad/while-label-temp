import React, { FC } from "react";
import { TagSelected } from "react-tag-autocomplete";

import AutoCompleteTagInput from "@/components/v2/AutoCompleteTagInput";
import sessionConfig from "@/config/session";
import { useGetProductsTags } from "@/hooks/queries/products/useProductQuery";
import usePermissions from "@/hooks/v2/usePermissions";
import { User } from "@/types";
import { getFromLocalStorage } from "@/utils";

type Props = {
  tags: string[];
  setFieldValue: (field: string, value: any) => void;
};

const ItemTags: FC<Props> = ({ tags, setFieldValue }) => {
  const { data: tagsSuggestions } = useGetProductsTags();

  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const updateProductTagsPermissions = hasPermission("productsTag:update");

  const handleTagsChange = (newTags: TagSelected[]) => {
    setFieldValue(
      "tags",
      newTags.map((tag) => tag?.value?.toString()),
    );
  };

  return (
    <div className="items-edit-modal-tags w-full">
      <h1 className="pb-2 font-medium">Product Tags</h1>
      <AutoCompleteTagInput
        isDisabled={!updateProductTagsPermissions}
        selected={tags.map((tag) => ({ label: tag, value: tag }))}
        setSelected={handleTagsChange}
        suggestions={
          tagsSuggestions?.map((item) => ({
            label: item,
            value: item,
          })) || []
        }
      />
      <p className="py-2 text-[#6D7175]">
        Each tag should be separated with commas or press enter
      </p>
    </div>
  );
};

export default ItemTags;
