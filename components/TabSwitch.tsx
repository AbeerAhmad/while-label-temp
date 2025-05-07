import React, { FC } from "react";

import Switch from "./v2/Switch";

type Props = {
  tabs: Array<{
    tabName: string;
    dataCy?: string;
    /** hasToggle prop on component level must be true for these options to take effect */
    toggleOptions?: {
      action: () => void;
      value: boolean;
    };
  }>;
  hasToggle?: boolean;
  fullWidth?: boolean;
  disableSwitch?: boolean;
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  titleCenter?: boolean;
  customText?: boolean;
  width?: number;
};

const TabSwitch: FC<Props> = ({
  tabs,
  hasToggle,
  activeTab,
  fullWidth,
  setActiveTab,
  disableSwitch = false,
  titleCenter = false,
  customText = false,
  width = 0,
}) => {
  return (
    <div className="flex w-full">
      {tabs.map((tab, index) => {
        const isActive = activeTab === tabs[index].tabName;
        return (
          <div
            key={index.toString()}
            className={`flex flex-col  ${
              fullWidth ? "w-full items-start" : "items-center"
            } ${width && `w-[${width}px]`}`}
          >
            <button
              type="button"
              className={`mb-2 flex w-full ${
                !hasToggle && titleCenter ? "justify-center" : "justify-between"
              } px-4`}
              onClick={() => setActiveTab(tab.tabName)}
              data-cy={tab.dataCy}
            >
              <span
                className={`text-base font-normal capitalize ${
                  customText
                    ? `${
                        isActive
                          ? "font-semibold"
                          : "font-normal text-[#6D7175]"
                      }`
                    : ""
                }`}
              >
                {tab.tabName}
              </span>
              {hasToggle && tab.toggleOptions && (
                <Switch
                  isSelected={tab.toggleOptions?.value}
                  isDisabled={disableSwitch}
                  onValueChange={tab.toggleOptions.action}
                />
              )}
            </button>
            <span
              className={`${
                isActive ? "rounded-t-xl border-2 border-blue-500" : ""
              } flex w-full transition ease-linear`}
            />
          </div>
        );
      })}
    </div>
  );
};

export default TabSwitch;
