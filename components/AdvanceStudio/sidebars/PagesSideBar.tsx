import classNames from "classnames";
import Image from "next/image";
import React from "react";
import { MdClose } from "react-icons/md";

import { ACTIVE_TAB_COLOR } from "../../../config/constants";
import {
  SettingTabs,
  SidebarTab,
  SidebarTabType,
} from "../../../types/AdvanceStudioTypes";
import { join, replaceAll } from "../../../utils";
import Spacer from "../../Spacer";
interface Props {
  isOpen: boolean;
  toggleOpen: () => void;
  currentTab: SidebarTab;
  setCurrentTab: (key: SidebarTab) => void;
  setSettingTab: (key: SettingTabs) => void;
}
export default function PagesSideBar({
  isOpen,
  toggleOpen,
  currentTab,
  setCurrentTab,
  setSettingTab,
}: Props) {
  return (
    <div
      className={classNames(
        "absolute md:relative z-10 px-0 md:px-5 flex w-[100%] bg-black/30 md:bg-[#FFFFFF] md:drop-shadow-md md:w-[272px] md:pt-[30px]",
        {
          "hidden md:block": !isOpen,
        },
      )}
    >
      <div className="w-ful flex flex-1">
        <div className="customSideBarHeight flex w-[90%] flex-col justify-between bg-[#FFFFFF] sm:border-r-0 md:w-full">
          <ul className={classNames("h-full overflow-x-auto overflow-y-auto")}>
            {TABS.map((tab) => {
              const isActive = currentTab === tab.key;
              return (
                <li
                  data-cy={join(tab?.name)}
                  key={tab.name}
                  onClick={() => {
                    if (tab.key === "ORDER") {
                      setSettingTab("Layout");
                    } else if (tab.key === "HOME") {
                      setSettingTab("Blocks");
                    }
                    setCurrentTab(tab.key);
                  }}
                  role="presentation"
                  className={`flex cursor-pointer items-center space-x-2 ${
                    isActive ? " text-pd-blue-450" : "text-black"
                  }
                      `}
                >
                  <div className="flex w-full">
                    {isActive && (
                      <div className="h-10 rounded-r-md border-l-3 border-pd-blue-450"></div>
                    )}
                    <div
                      className={`flex w-full items-center gap-[0.3125rem] px-4 py-2 ${
                        isActive
                          ? "mx-1 rounded-md bg-pd-gray-225 !px-2"
                          : "text-black"
                      }`}
                    >
                      <Image
                        style={{
                          filter: isActive ? ACTIVE_TAB_COLOR : "",
                        }}
                        width={23}
                        height={23}
                        src={`/svg/${join(tab.name)}.svg`}
                        alt="item"
                      />
                      <span
                        className={classNames(
                          `text-base md:text-sm  ${
                            isActive ? `font-bold` : `font-medium `
                          }`,
                        )}
                      >
                        {tab.name}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
            <Spacer mdheight={20} height={20} />
            <div className="mx-5 md:mx-0">
              <p className="text-xl font-medium text-[#202223]">
                Other elements
              </p>
              <div className="ml-4 mt-3">
                {OtherTabs?.map((othertab) => {
                  const isActive = currentTab === othertab.key;
                  return (
                    <div
                      key={othertab.key}
                      className="flex h-10 w-full cursor-pointer items-center"
                      onClick={() => {
                        setCurrentTab(othertab.key);
                      }}
                      role="presentation"
                    >
                      <p
                        className={`text-[${
                          isActive ? "#0171EA" : "#202223"
                        }] w-full text-sm font-normal`}
                        data-cy={replaceAll(othertab?.name)}
                      >
                        {othertab?.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </ul>
        </div>
        {isOpen ? (
          <div
            className="mt-[0.8rem] flex w-[10%] items-baseline justify-center md:hidden"
            onClick={toggleOpen}
            role="presentation"
          >
            <MdClose color="white" size={25} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
const TABS: SidebarTabType[] = [
  {
    name: "Home",
    key: "HOME",
  },
  {
    name: "Order",
    key: "ORDER",
  },
];
const OtherTabs: SidebarTabType[] = [
  {
    name: "Onboarding setup",
    key: "ONBOARDING_SETUP",
  },
  {
    name: "Floating button",
    key: "FLOATING_BUTTON",
  },
  {
    name: "Loader",
    key: "LOADER",
  },
  {
    name: "Fulfillment instruction",
    key: "FULFILLMENT_INSTRUCTION",
  },
  {
    name: "Subscription",
    key: "SUBSCRIPTION",
  },
];
