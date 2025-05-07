import { Button, cn } from "@nextui-org/react";
import React, { ChangeEvent, FC, ReactNode } from "react";
import { BiSearch } from "react-icons/bi";
import { IoSearchSharp } from "react-icons/io5";

import Input from "./Input";

type SearchBarProps = {
  showActionButton?: boolean;
  actionButton?: boolean;
  showSearchIcon?: boolean;
  startContent?: ReactNode;
  className?: string;
  placeholder?: string;
  setActionButton?: (val: any) => void;
  handler: (val: string) => void;
  cancelCallback?: () => void;
  buttonClass?: string;
  value?: string;
};

const SearchBar: FC<SearchBarProps> = ({
  showActionButton = false,
  showSearchIcon = false,
  actionButton,
  startContent,
  className = "w-full sm:min-w-[17rem]",
  buttonClass,
  handler,
  placeholder,
  setActionButton,
  cancelCallback,
  value,
  ...otherProps
}) => {
  return (
    <>
      {showActionButton ? (
        <div className="w-full">
          {actionButton ? (
            <div className="flex items-center gap-2">
              <Input
                type="text"
                className={className}
                startContent={
                  startContent
                    ? startContent
                    : showSearchIcon && (
                        <div>
                          <BiSearch color="#5C5F62" size={18} />
                        </div>
                      )
                }
                value={value}
                placeholder={placeholder}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  handler(e.target.value);
                }}
                {...otherProps}
              />
              <button
                className="text-pd-blue-500"
                onClick={() => {
                  if (setActionButton) {
                    setActionButton(!actionButton);
                  }
                  if (cancelCallback) {
                    cancelCallback();
                  }
                }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <Button
              isIconOnly
              className={cn(
                `w-full min-w-fit justify-start bg-[#F1F2F3] text-black sm:min-w-[17rem]`,
                buttonClass,
              )}
              onClick={() => {
                if (setActionButton) {
                  setActionButton(!actionButton);
                }
              }}
              data-cy={"show_search_bar"}
            >
              <div className="flex items-center gap-2 px-2">
                <IoSearchSharp color="#5C5F62" size={22} />
                <h4 className=" text-sm">{placeholder ?? "Search"}</h4>
              </div>
            </Button>
          )}
        </div>
      ) : (
        <Input
          type="text"
          className={className}
          startContent={
            startContent
              ? startContent
              : showSearchIcon && (
                  <div>
                    <BiSearch color="#5C5F62" size={18} />
                  </div>
                )
          }
          value={value}
          placeholder={placeholder}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            handler(e.target.value);
          }}
          {...otherProps}
        />
      )}
    </>
  );
};

export default SearchBar;
