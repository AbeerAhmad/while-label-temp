import {
  Button,
  cn,
  Listbox,
  ListboxItem,
  Popover as NextPopover,
  PopoverContent,
  PopoverProps as DefaultPopoverProps,
  PopoverTrigger,
} from "@nextui-org/react";
import React, { FC, ReactNode, useEffect, useRef, useState } from "react";
import { BiCaretDown } from "react-icons/bi";
import { IoIosArrowDown } from "react-icons/io";

import Checkbox from "./Checkbox";
import SearchBar from "./SearchBar";

type Selection = Set<string>;
type ItemData = {
  key: string;
  value: string;
  label: ReactNode;
  image?: string;
};
type FilterableSelectProps = {
  baseClass?: string; // The main popover slot, it wraps the popover content.
  triggerClass?: string; // The popover trigger slot, it has small styles to ensure the trigger works correctly.
  backdropClass?: string; //  The backdrop slot, it contains the backdrop styles.
  arrowClass?: string; // The arrow slot, it wraps the popover arrow, the placement of the arrow is based on the popover placement, e.g. data-[placement=top]:....
  buttonClass?: string; // The button of the popover.
  listBoxClass?: string; // The listbox that wraps listbox items.
  listboxItemClass?: string; // The listbox item of popover.
  listboxVariant?: "flat" | "light" | "shadow" | "bordered" | "solid" | "faded"; // The listbox variant.
  selectionMode?: "multiple" | "single";
  listboxItemIcon?: string;
  data: ItemData[];
  buttonLabel?: string;
  showSearchIcon?: boolean;
  showButtonArrow?: boolean;
  showSearchBar?: boolean;
  defaultSelectedKeys?: string[];
  parentSelectedKeys?: string[] | undefined;
  menuContent?: ReactNode;
  useSelectStyle?: boolean;
  selectStyleLabel?: string;
  selectAllOption?: string;
  triggerDataCy?: string;
  searchBarPlaceholder?: string;
  showStartContent?: boolean;
  popoverContentClassName?: string;
  disallowEmptySelection?: boolean;
  handleSearch?: (value: string) => void;
  onSelectionChange: (keys: string[]) => void;
  setSearchValue?: (value: string) => void;
  getCustomStartContent?: (item: ItemData) => ReactNode;
  allowCustomStartContent?: boolean;
  closeOnSelect?: boolean;
} & Omit<DefaultPopoverProps, "children">;

const FilterableSelect: FC<FilterableSelectProps> = ({
  baseClass = "w-full",
  triggerClass = "",
  backdropClass = "",
  arrowClass = "",
  buttonLabel = "",
  buttonClass = "",
  listBoxClass = "!mx-0",
  listboxItemClass = "",
  listboxItemIcon = " ",
  listboxVariant = "flat",
  selectionMode = "single",
  showSearchIcon = true,
  showButtonArrow = true,
  showStartContent = true,
  selectAllOption = "",
  menuContent,
  showSearchBar = true,
  defaultSelectedKeys = [],
  useSelectStyle = false,
  disallowEmptySelection,
  popoverContentClassName = "w-full",
  selectStyleLabel = "",
  searchBarPlaceholder = "",
  parentSelectedKeys,
  data,
  handleSearch,
  setSearchValue,
  onSelectionChange = () => null,
  triggerDataCy = "select",
  allowCustomStartContent = false,
  getCustomStartContent,
  closeOnSelect = false,
  ...otherProps
}) => {
  const [selectedKeys, setSelectedKeys] = useState<Selection>(
    new Set([...defaultSelectedKeys]),
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [triggerWidth, setTriggerWidth] = useState("250px");
  const [listItems, setListItems] = useState(data);
  const selectedItem =
    selectedKeys.size > 0
      ? data?.find((value) => value.key === Array.from(selectedKeys)[0])
      : null;
  const renderButtonLabel: string =
    selectedKeys.size === data.length && selectAllOption
      ? selectAllOption
      : selectedKeys.size > 0
        ? `${String(selectedItem?.value)}${selectedKeys.size > 1 ? "..." : ""}`
        : buttonLabel;

  const defaultHandleSearch = (searchValue: string) => {
    const filteredData = data.filter((item) =>
      item?.value.toLowerCase().includes(searchValue.toLowerCase()),
    );
    setListItems(filteredData);
  };

  const handleSelectionChange = (keys: Selection) => {
    const selectedKeys = new Set(Array.from(keys));
    setSelectedKeys(selectedKeys);
    onSelectionChange(Array.from(keys));
  };

  useEffect(() => {
    if (parentSelectedKeys) {
      setSelectedKeys(new Set([...parentSelectedKeys]));
    }
  }, [parentSelectedKeys]);

  useEffect(() => {
    if (triggerRef.current) {
      setTriggerWidth(`${triggerRef.current.offsetWidth}px`);
    }
  }, []);

  return (
    <NextPopover
      style={{ minWidth: `${triggerWidth}` }}
      onOpenChange={() => setListItems(data)}
      classNames={{
        base: `${baseClass}`,
        trigger: `${triggerClass}`,
        backdrop: `${backdropClass}`,
        arrow: `${arrowClass}`,
      }}
      {...otherProps}
      triggerRef={triggerRef}
    >
      <PopoverTrigger>
        {menuContent ? (
          menuContent
        ) : useSelectStyle ? (
          <Button
            disableAnimation
            disableRipple
            className={cn(
              "flex h-full w-full justify-between border-none m-0 py-1 px-0 ",
              buttonClass,
            )}
            variant="bordered"
            color="default"
            data-cy={`${triggerDataCy}_useSelectStyle`}
          >
            <div
              className={cn("flex h-full w-full ", {
                "flex-col items-start": selectStyleLabel,
              })}
            >
              <h1 className="pb-1.5">{selectStyleLabel}</h1>
              <div className="flex w-full items-center justify-between gap-1 rounded-small border-medium border-default-200 px-4 py-2 text-[#202223]">
                <div className="flex items-center gap-2">
                  {allowCustomStartContent &&
                    selectedItem &&
                    getCustomStartContent &&
                    getCustomStartContent(selectedItem)}
                  {renderButtonLabel}
                </div>
                {showButtonArrow && <IoIosArrowDown color="#5C5F62" />}
              </div>
            </div>
          </Button>
        ) : (
          <Button
            className={cn("w-full ", buttonClass)}
            endContent={showButtonArrow && <BiCaretDown />}
          >
            {renderButtonLabel}
          </Button>
        )}
      </PopoverTrigger>

      <PopoverContent className={popoverContentClassName}>
        {showSearchBar && (
          <SearchBar
            placeholder={searchBarPlaceholder}
            showSearchIcon={showSearchIcon}
            handler={(value: string) => {
              if (setSearchValue) {
                setSearchValue(value);
              }
              if (handleSearch) {
                handleSearch(value);
              } else defaultHandleSearch(value);
            }}
          />
        )}

        {selectAllOption && (
          <Listbox
            aria-label="perdiem-listbox-selector"
            className={cn(
              "max-h-48 pt-0 px-0 mt-2 overflow-y-auto",
              listBoxClass,
            )}
            disallowEmptySelection={disallowEmptySelection}
            itemClasses={{
              base: [
                "rounded-md",
                "transition-opacity",
                "data-[hover=true]:bg-[#F2F7FE]",
                "data-[selectable=true]:focus:bg-[#F2F7FE]",
                "data-[focus-visible=true]:ring-[#F2F7FE]",
              ],
            }}
          >
            <ListboxItem
              className={listboxItemClass}
              key={"All selector"}
              textValue="All selector"
              selectedIcon={listboxItemIcon}
              onClick={() => {
                let newSelection;
                if (data.length === selectedKeys.size) {
                  newSelection = new Set([data[0].key]);
                } else {
                  newSelection = new Set(data.map((value) => value.key));
                }

                handleSelectionChange(newSelection as Selection);
              }}
              startContent={
                showStartContent ? (
                  <Checkbox
                    onValueChange={(checked) => {
                      let newSelection;

                      if (checked) {
                        newSelection = new Set(data.map((value) => value.key));
                      } else {
                        newSelection = new Set([data[0].key]);
                      }

                      handleSelectionChange(newSelection as Selection);
                    }}
                    isSelected={selectedKeys.size === data.length}
                  />
                ) : (
                  ""
                )
              }
            >
              {selectAllOption}
            </ListboxItem>
          </Listbox>
        )}
        <Listbox
          aria-label="perdiem-listbox"
          className={cn("max-h-48 pt-0 px-0 overflow-y-auto", listBoxClass)}
          disallowEmptySelection={disallowEmptySelection}
          itemClasses={{
            base: [
              "rounded-md",
              "transition-opacity",
              "data-[hover=true]:bg-[#F2F7FE]",
              "data-[selectable=true]:focus:bg-[#F2F7FE]",
              "data-[focus-visible=true]:ring-[#F2F7FE]",
            ],
          }}
          selectedKeys={selectedKeys}
          variant={listboxVariant}
          selectionMode={selectionMode}
          onSelectionChange={(selectedKeys) => {
            if (closeOnSelect) {
              triggerRef?.current?.click();
            }
            if (selectionMode === "single") {
              const keys = Array.from(selectedKeys);
              const newKey = new Set(
                keys.length > 1 ? [] : keys.length > 0 ? [keys[0]] : [],
              );
              return handleSelectionChange(newKey as Selection);
            } else {
              return handleSelectionChange(selectedKeys as Selection);
            }
          }}
        >
          {listItems.map((item, index) => (
            <ListboxItem
              className={listboxItemClass}
              key={item.key}
              textValue={item.value}
              value={item.value}
              selectedIcon={listboxItemIcon}
              startContent={
                allowCustomStartContent && getCustomStartContent ? (
                  getCustomStartContent(item)
                ) : showStartContent ? (
                  <Checkbox
                    onValueChange={(checked) => {
                      let newSelection;

                      if (selectionMode === "single") {
                        newSelection = checked
                          ? new Set([item.key])
                          : new Set([]);
                      } else if (selectionMode === "multiple") {
                        if (checked) {
                          newSelection = new Set([
                            ...Array.from(selectedKeys),
                            item.key,
                          ]);
                        } else {
                          newSelection = new Set(
                            Array.from(selectedKeys).filter(
                              (key) => key !== item.key,
                            ),
                          );
                        }
                      }
                      handleSelectionChange(newSelection as Selection);
                    }}
                    isSelected={selectedKeys.has(item.key)}
                    data-cy={`select_item_${index}`}
                  />
                ) : (
                  ""
                )
              }
            >
              {item.label}
            </ListboxItem>
          ))}
        </Listbox>
      </PopoverContent>
    </NextPopover>
  );
};
export default FilterableSelect;
