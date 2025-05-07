import classNames from "classnames";
import { useRouter } from "next/router";
import React, {
  FC,
  PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import { ADVANCE_LAYOUT_THEME, defaultLanguage } from "../../config/constants";
import { useAdvanceLayout } from "../../hooks/useAdvanceLayout";
import useModal from "../../hooks/v2/useModal";
import { SettingTabs, SidebarTab } from "../../types/AdvanceStudioTypes";
import CreateAccountModal from "../modals/CreateAccountModal";
import BottomTab from "./components/BottomTab";
import BurgerAndSettingIcon from "./components/BurgerAndSettingIcon";
import StudioNavbar from "./components/StudioNavbar";
import PagesSideBar from "./sidebars/PagesSideBar";
import SettingSideBar from "./sidebars/SettingSideBar";
import HomeUi from "./UiComponents/HomeUi/HomeUi";
import OnBoardingUi from "./UiComponents/OnBoardingUi/OnBoardingUi";
import OrderUi from "./UiComponents/Orderui/OrderUi";
import OtherTabUi from "./UiComponents/OtherTabUi/OtherTabUi";
import SubscriptionTextUi from "./UiComponents/OtherTabUi/SubscriptionTextUi";

const AdvanceStudio: FC<PropsWithChildren<unknown> & { bgWhite?: boolean }> = ({
  bgWhite = true,
}) => {
  const [isOpen, setOpen] = useState(false);
  const [isSettingOpen, setSettingOpen] = useState(false);
  const [settingTab, setSettingTab] = useState<SettingTabs>("Blocks");
  const [currentTab, setCurrentTab] = useState<SidebarTab>("HOME");
  const signInModal = useModal();
  const { data: store } = useGetActiveStore();
  const {
    initialaizeTheme,
    isUnsavedChanges,
    setSlidesData,
    setSelectedVertical,
    defaultSlides,
  } = useAdvanceLayout();
  const router = useRouter();
  const toggleOpen = useCallback(() => {
    setOpen(!isOpen);
    setSettingOpen(false);
  }, [isOpen]);

  const toggleSettingOpen = useCallback(() => {
    setSettingOpen(!isSettingOpen);
    setOpen(false);
  }, [isSettingOpen]);
  const getSelectedCategory = () => {
    if (store?.onboarding_config) {
      const imageUrl = store?.onboarding_config[0]?.image_url;
      if (imageUrl?.includes("/wl/") || imageUrl?.includes("/uploads/")) {
        return "custom";
      } else {
        const splitText = imageUrl?.split("vertical_images/");
        const currentVertical =
          splitText?.length > 1 ? splitText[1]?.split("/") : [""];
        return currentVertical[0];
      }
    } else {
      return null;
    }
  };
  useEffect(() => {
    if (store) {
      initialaizeTheme(
        store?.theme ?? ADVANCE_LAYOUT_THEME,
        {
          logo_url: store?.logo_url ?? "",
          primary_color: store?.primary_color ?? "",
        },
        store?.language ?? defaultLanguage,
      );
      const onBoardingSlide = store?.onboarding_config || [];
      setSlidesData(
        onBoardingSlide?.length > 0 ? onBoardingSlide : defaultSlides,
      );
      const selectedCategory = getSelectedCategory();
      if (selectedCategory) {
        setSelectedVertical(selectedCategory);
      }
    } else {
      setSlidesData(defaultSlides);
    }
  }, []);

  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    if (isUnsavedChanges) {
      const confirmationMessage =
        "Are you sure you want to leave? Changes may not be saved.";
      event.returnValue = confirmationMessage;
      return confirmationMessage;
    }
  };
  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [router, isUnsavedChanges]);
  return (
    <>
      <div
        className={`${
          bgWhite ? "bg-pd-gray-50 sm:bg-white" : " bg-pd-gray-50"
        } "min-h-full border-gray-400" relative border-r`}
      >
        <StudioNavbar />
        <BurgerAndSettingIcon
          toggleOpen={toggleOpen}
          toggleSettingOpen={toggleSettingOpen}
        />
        {/* Horizantal componenets */}
        <div
          className={classNames(
            "flex justify-between w-full md:pt-[76px] relative  bg-[#FFFFFF]",
          )}
        >
          {/* Left Pages SideBar */}
          <PagesSideBar
            isOpen={isOpen}
            toggleOpen={toggleOpen}
            currentTab={currentTab}
            setSettingTab={setSettingTab}
            setCurrentTab={setCurrentTab}
          />
          {/* Center View Area */}
          <div className="hideScrollBar flex h-[calc(100vh-76px)] w-full items-center justify-center overflow-auto md:w-auto">
            {["HOME", "ORDER", "ONBOARDING_SETUP", "SUBSCRIPTION"].includes(
              currentTab,
            ) ? (
              <div className="relative flex h-[845px] w-[420px] scale-75 justify-center rounded-[50px]">
                <div className="advanceStudioFrame" />
                <div className="mt-[20px] flex h-[804px] w-[375px]  overflow-hidden rounded-[46px]">
                  <div className="z-10 flex size-full  flex-col  justify-between">
                    <div className="hideScrollBar flex-1 overflow-auto">
                      {
                        {
                          HOME: <HomeUi />,
                          ORDER: <OrderUi />,
                          FLOATING_BUTTON: <></>,
                          LOADER: <></>,
                          SUBSCRIPTION: <SubscriptionTextUi />,
                          FULFILLMENT_INSTRUCTION: <></>,
                          ONBOARDING_SETUP: <OnBoardingUi />,
                        }[currentTab]
                      }
                    </div>
                    {!["ONBOARDING_SETUP", "SUBSCRIPTION"].includes(
                      currentTab,
                    ) && <BottomTab activeTab={currentTab} />}
                  </div>
                </div>
              </div>
            ) : (
              <OtherTabUi currentTab={currentTab} />
            )}
          </div>
          {/* setting Drawer */}
          <SettingSideBar
            isSettingOpen={isSettingOpen}
            toggleSettingOpen={toggleSettingOpen}
            currentTab={currentTab}
            setSettingTab={setSettingTab}
            settingTab={settingTab}
          />
        </div>
        <CreateAccountModal signInModal={signInModal} />
      </div>
    </>
  );
};

export default AdvanceStudio;
