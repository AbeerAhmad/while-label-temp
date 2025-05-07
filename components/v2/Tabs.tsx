import {
  cn,
  Tabs as NextTabs,
  TabsProps as DefaultProps,
} from "@nextui-org/react";
import React, { FC } from "react";

type TabsProps = DefaultProps & {
  baseClass?: string; // The main tabs slot, it wraps the items and the panels.
  tabListClass?: string; // The tab list slot, it wraps the tab items.
  tabClass?: string; // The tab slot, it wraps the tab item.
  tabContentClass?: string; // The tab content slot, it wraps the tab content.
  cursorClass?: string; // The cursor slot, it wraps the cursor. This is only visible when disableAnimation=false
  panelClass?: string; // The panel slot, it wraps the tab panel (content).
  showDivider?: boolean;
};

const Tabs: FC<TabsProps> = ({
  baseClass = "",
  tabListClass = "gap-6 w-full relative rounded-none p-0",
  tabClass = "w-full",
  tabContentClass = "group-data-[selected=true]:font-medium",
  cursorClass = "w-full rounded-t-xl rounded-4 min-h-[0.1875rem]",
  panelClass = "",
  color = "primary",
  variant = "underlined",
  showDivider = true,
  children,
  ...otherProps
}) => {
  return (
    <NextTabs
      classNames={{
        base: `${baseClass} ${cn({
          "border-b border-divider": showDivider,
        })}`,
        tabList: `${tabListClass}`,
        tab: `${tabClass}`,
        tabContent: `${tabContentClass}`,
        cursor: `${cursorClass}`,
        panel: `${panelClass}`,
      }}
      color={color}
      variant={variant}
      aria-label="Dynamic tabs"
      {...otherProps}
    >
      {children}
    </NextTabs>
  );
};

export default Tabs;
