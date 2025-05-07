import Image from "next/image";
import React from "react";
import { GiHamburgerMenu } from "react-icons/gi";

import { join } from "../../../utils";

interface Props {
  toggleOpen: () => void;
  toggleSettingOpen: () => void;
}
export default function BurgerAndSettingIcon({
  toggleOpen,
  toggleSettingOpen,
}: Props) {
  return (
    <div className="flex items-center justify-between bg-[#FFFFFF] p-5 pt-[96px] md:hidden">
      <div className="cursor-pointer" onClick={toggleOpen} role="presentation">
        <GiHamburgerMenu size={24} />
      </div>
      <div
        className="cursor-pointer"
        onClick={toggleSettingOpen}
        role="presentation"
      >
        <Image
          width={24}
          height={24}
          src={`/svg/${join("settings")}.svg`}
          alt="item"
        />
      </div>
    </div>
  );
}
