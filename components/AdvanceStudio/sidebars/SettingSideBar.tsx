import classNames from "classnames";
import React from "react";
import { MdClose } from "react-icons/md";

import { SettingTabs, SidebarTab } from "../../../types/AdvanceStudioTypes";
import Spacer from "../../Spacer";
import TabSwitch from "../../TabSwitch";
import AdvanceFulfillmentInstructionCustomization from "../components/AdvanceFulfillmentInstructionCustomization";
import AdvanceLoaderCustomization from "../components/AdvanceLoaderCustomization";
import FloationButtons from "../components/FloationButtons";
import MakeSubscriptionText from "../components/MakeSubscriptionText";
import OnboardingSettings from "../components/OnboardingSettings";
import SettingBlocks from "../components/SettingBlocks";
import SettingLayout from "../components/SettingLayout";
import SettingStyle from "../components/SettingStyle";
interface Props {
  isSettingOpen: boolean;
  toggleSettingOpen: () => void;
  currentTab: SidebarTab;
  settingTab: SettingTabs;
  setSettingTab: (key: SettingTabs) => void;
}
export default function SettingSideBar({
  isSettingOpen,
  toggleSettingOpen,
  currentTab,
  settingTab,
  setSettingTab,
}: Props) {
  return (
    <div
      className={classNames(
        "absolute md:relative z-10 px-0  flex w-[100%] bg-black/30 md:bg-[#FFFFFF] md:drop-shadow-md md:w-[493px] md:pt-[20px]",
        {
          "hidden md:block": !isSettingOpen,
        },
      )}
    >
      <div className="w-ful flex flex-1">
        {isSettingOpen ? (
          <div
            className="mt-[0.8rem] flex w-[10%] items-baseline justify-center md:hidden"
            onClick={toggleSettingOpen}
            role="presentation"
          >
            <MdClose color="white" size={25} />
          </div>
        ) : null}
        <div className="customSideBarHeight flex w-[90%] flex-col bg-[#FFFFFF] px-5 sm:border-r-0 md:w-full">
          {["HOME", "ORDER"].includes(currentTab) && (
            <>
              <div className="mt-4 flex items-center justify-between border-b-1 border-[#E1E3E5]">
                <TabSwitch
                  tabs={settingTabConfig[currentTab]}
                  activeTab={settingTab}
                  setActiveTab={(type) => setSettingTab(type as SettingTabs)}
                  fullWidth
                  width={226}
                  titleCenter
                  customText
                />
              </div>
              <Spacer height={10} mdheight={30} />
              {
                {
                  Blocks: <SettingBlocks />,
                  Layout: <SettingLayout currentTab={currentTab} />,
                  Style: <SettingStyle currentTab={currentTab} />,
                }[settingTab]
              }
              <Spacer height={20} />
            </>
          )}
          {currentTab === "ONBOARDING_SETUP" && <OnboardingSettings />}
          {currentTab === "FLOATING_BUTTON" && <FloationButtons />}
          {currentTab === "LOADER" && <AdvanceLoaderCustomization />}
          {currentTab === "SUBSCRIPTION" && <MakeSubscriptionText />}
          {currentTab === "FULFILLMENT_INSTRUCTION" && (
            <AdvanceFulfillmentInstructionCustomization />
          )}
        </div>
      </div>
    </div>
  );
}
const settingTabConfig = {
  HOME: [
    {
      tabName: "Blocks",
      dataCy: "home_tab_blocks",
    },
    {
      tabName: "Style",
      dataCy: "home_tab_style",
    },
  ],
  ORDER: [
    {
      tabName: "Layout",
      dataCy: "order_tab_layout",
    },
    {
      tabName: "Style",
      dataCy: "order_tab_style",
    },
  ],
  FLOATING_BUTTON: [],
  LOADER: [],
  SUBSCRIPTION: [],
  FULFILLMENT_INSTRUCTION: [],
  ONBOARDING_SETUP: [],
};
