import React from "react";

import { useAdvanceLayout } from "../../../hooks/useAdvanceLayout";
import { SidebarTab } from "../../../types/AdvanceStudioTypes";
import AccountIcon from "../svgs/AccountIcon";
import HomeIcon from "../svgs/HomeIcon";
import OrderIcon from "../svgs/OrderIcon";
interface Props {
  activeTab: SidebarTab;
}
export default function BottomTab({ activeTab }: Props) {
  const { appInfo, i18n } = useAdvanceLayout();

  const brandColor = appInfo.primary_color;
  const tabs = [
    {
      name: i18n("Home"),
      icon: (color: string) => <HomeIcon color={color} />,
    },
    {
      name: i18n("Order"),
      icon: (color: string) => <OrderIcon color={color} />,
    },
    {
      name: i18n("Account"),
      icon: (color: string) => <AccountIcon color={color} />,
    },
  ];
  return (
    <div className="flex h-[94px] items-center  px-8">
      <div className="flex flex-1 justify-between">
        {tabs?.map((tab) => {
          const isActiveTab =
            tab.name.toLowerCase() === activeTab.toLowerCase();
          return (
            <div
              key={tab?.name}
              className="flex h-[49px] flex-col items-center justify-between"
            >
              {tab.icon(isActiveTab ? brandColor : "#B8B8B8")}
              <p
                className={`text-xs font-normal`}
                style={{
                  color: isActiveTab ? brandColor : "#B8B8B8",
                }}
              >
                {tab.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
