import classNames from "classnames";
import Link from "next/link";
import { useRouter } from "next/router";
import React from "react";

import sessionConfig from "../../../config/session";
import { useAdvanceLayout } from "../../../hooks/useAdvanceLayout";
import usePermissions from "../../../hooks/v2/usePermissions";
import { User } from "../../../types";
import {
  LayoutTabDataItem,
  SidebarTab,
} from "../../../types/AdvanceStudioTypes";
import { getFromLocalStorage } from "../../../utils";
import Title from "../../PageHeader";
import Spacer from "../../Spacer";
import ThemeCard from "./ThemeCard";

interface Props {
  currentTab: SidebarTab;
}

export default function SettingLayout({ currentTab }: Props) {
  const router = useRouter();
  const { setTheme, theme } = useAdvanceLayout();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const updateAppTextsPermissions = hasPermission("theme:update");

  return (
    <>
      <Title
        content="Pick a layout"
        className={classNames("text-xl font-medium text-[#202223] leading-6")}
      />
      <h2 className="text-sm font-normal leading-6 text-[#202223]">
        Layouts add flair to your app design, and can be customized by editing
        blocks in the <Link href="/advance-studio">full version</Link>.
      </h2>
      <Spacer height={10} mdheight={30} />
      <div className="grid h-[70vh] grid-cols-1 gap-[10px] overflow-y-auto">
        {layoutTabData
          .filter((item) => item.tab === currentTab)
          .map((item, index) => {
            return (
              <ThemeCard
                item={item}
                onApply={() => {
                  if (item?.type) {
                    setTheme("product_layout", item?.type);
                  }
                }}
                isApplied={item?.type == theme?.product_layout}
                key={index}
                onCustomize={() => router.push("/advance-studio")}
                isDisabled={!updateAppTextsPermissions}
              />
            );
          })}
      </div>
    </>
  );
}
const layoutTabData: LayoutTabDataItem[] = [
  {
    id: 0,
    title: "StarDash",
    description: "Background color, floating buttons, plus other features.",
    img: "/svg/AdvanceStudio/StudioLayoutCard.svg",
    tab: "HOME",
    showCustomize: false,
  },
  {
    id: 1,
    title: "Creative",
    description: "Background color, floating buttons, plus other features.",
    img: "/svg/AdvanceStudio/StudioLayoutCardCreative.svg",
    tab: "HOME",
    showCustomize: false,
  },
  {
    id: 2,
    title: "Double Column",
    description: "Displays items using two columns",
    img: "/svg/AdvanceStudio/StudioDoubleColum.svg",
    tab: "ORDER",
    showCustomize: false,
    type: "double_column",
  },
  {
    id: 3,
    title: "Single Column",
    description: "Display items using a single column",
    img: "/svg/AdvanceStudio/StudioSingleColum.svg",
    tab: "ORDER",
    showCustomize: false,
    type: "single_column",
  },
  // {
  //   title: "Carousel",
  //   description: "Display items using a single horizontal carousel",
  //   img: "/svg/AdvanceStudio/StudioCarousel.svg",
  //   tab: "ORDER",
  //   showCustomize: false,
  // },
];
