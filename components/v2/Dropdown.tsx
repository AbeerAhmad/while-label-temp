import {
  Dropdown as NextDropdown,
  DropdownMenu,
  DropdownMenuProps as DefaultProps,
  DropdownTrigger,
} from "@nextui-org/react";
import React, { FC, ReactNode } from "react";
import { MdMoreHoriz } from "react-icons/md";

type DropdownProps = DefaultProps & {
  baseClass?: string; // The main slot for the dropdown. It wraps all the other slots.
  triggerClass?: string; // The trigger of the dropdown.
  backdropClass?: string; // The backdropClass of the dropdown.
  arrowClass?: string; // The arrow of the dropdown.
  useMenuIcon?: boolean;
  isDisabled?: boolean;
  triggerColor?: string;
  menuTriggerClass?: string;
  triggerDataCy?: string;
  customTrigger?: ReactNode;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  iconSize?: number;
};

const Dropdown: FC<DropdownProps> = ({
  baseClass = "",
  triggerClass = "",
  backdropClass = "",
  arrowClass = "",
  useMenuIcon = true,
  isDisabled = false,
  disabledKeys,
  triggerColor = "#A098AE",
  iconSize = 22,
  menuTriggerClass = "h-6 w-6 cursor-pointer",
  triggerDataCy = "trigger_dropdown",
  customTrigger = <MdMoreHoriz size={iconSize} color={triggerColor} />,
  isDismissable,
  isKeyboardDismissDisabled,
  children,
}) => {
  return (
    <NextDropdown
      classNames={{
        base: `${baseClass}`,
        trigger: `${triggerClass}`,
        backdrop: `${backdropClass}`,
        arrow: `${arrowClass}`,
      }}
      isDisabled={isDisabled}
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
    >
      <DropdownTrigger>
        {useMenuIcon ? (
          <div data-cy={triggerDataCy} className={menuTriggerClass}>
            <MdMoreHoriz size={iconSize} color={triggerColor} />
          </div>
        ) : (
          customTrigger
        )}
      </DropdownTrigger>
      <DropdownMenu
        disabledKeys={disabledKeys}
        itemClasses={{
          base: [
            "data-[hover=true]:bg-[#F2F7FE]",
            "data-[selectable=true]:focus:bg-[#F2F7FE]",
            "data-[focus-visible=true]:ring-[#F2F7FE]",
          ],
        }}
      >
        {children}
      </DropdownMenu>
    </NextDropdown>
  );
};

export default Dropdown;
