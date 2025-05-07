import React, { useCallback } from "react";
import { ReactTags, TagSelected, TagSuggestion } from "react-tag-autocomplete";
type Props = {
  selected: TagSelected[];
  setSelected: (tag: TagSelected[]) => void;
  suggestions: TagSuggestion[];
  isDisabled?: boolean;
};
export default function AutoCompleteTagInput({
  selected,
  setSelected,
  suggestions,
  isDisabled,
}: Props) {
  const onAdd = useCallback(
    (newTag: TagSelected) => {
      setSelected([...selected, newTag]);
    },
    [selected],
  );

  const onDelete = useCallback(
    (tagIndex: number) => {
      setSelected(selected.filter((_, i) => i !== tagIndex));
    },
    [selected],
  );

  return (
    <>
      <ReactTags
        labelText="Product tags"
        allowNew
        isDisabled={isDisabled}
        allowBackspace
        selected={selected}
        suggestions={suggestions.filter(
          (item) => !selected?.find((i) => i.label === item?.label),
        )}
        onAdd={onAdd}
        activateFirstOption
        onDelete={onDelete}
        noOptionsText="No matching tag"
        classNames={{
          root: "relative px-1 pt-1 border border-2 border-default-200 rounded-md bg-white cursor-text",
          rootIsActive: "is-active",
          rootIsDisabled:
            "opacity-75 bg-gray-300 pointer-events-none cursor-not-allowed",
          rootIsInvalid: "border-red-500 shadow-outline-red",
          label: "absolute left-[-10000px] top-auto w-1 h-1 overflow-hidden",
          tagList: "inline p-0",
          tagListItem: "inline list-none",
          tag: "react-tags__tag mr-1 mb-1 px-2 py-1 border rounded-md bg-[#eaeef2]",
          tagName: "",
          comboBox: "inline-block py-1 px-1.5 mb-1 max-w-full",
          input:
            "max-w-full m-0 p-0 border-none outline-none bg-transparent !ring-transparent",
          listBox:
            "absolute top-full left-0 right-0 max-h-32 overflow-y-auto bg-white border border-gray-300 rounded-md shadow-md mt-1",
          option: "p-1 px-2 cursor-pointer hover:bg-[#F2F7FE]",
          optionIsActive: "bg-[#F2F7FE] cursor-pointer",
          highlight: "bg-yellow-300",
        }}
      />
      <style>
        {`
           .react-tags__tag::after {
                content: '';
                display: inline-block;
                width: 0.65rem;
                height: 0.65rem;
                clip-path: polygon(10% 0, 0 10%, 40% 50%, 0 90%, 10% 100%, 50% 60%, 90% 100%, 100% 90%, 60% 50%, 100% 10%, 90% 0, 50% 40%);
                margin-left: 0.5rem;
                font-size: 0.875rem;
                background-color: #7c7d86;
              }
              .react-tags__tag:hover::after {
                background-color: red;
              }
            `}
      </style>
    </>
  );
}
