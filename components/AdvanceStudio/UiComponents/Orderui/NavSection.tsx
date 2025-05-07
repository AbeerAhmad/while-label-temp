import React from "react";
import { CiSearch } from "react-icons/ci";
import { FaCartShopping } from "react-icons/fa6";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";

import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

export default function NavSection() {
  const { i18n } = useAdvanceLayout();

  const text_color = "#1B1F2A";
  return (
    <div className="flex justify-between">
      <div>
        <p
          className={`text-left text-sm font-normal`}
          style={{ color: text_color }}
        >
          {i18n("Location")}
        </p>
        <div className="flex items-center justify-start gap-1">
          <p
            className={`text-center text-sm font-medium`}
            style={{ color: text_color }}
          >
            Ground avenue
          </p>

          <MdOutlineKeyboardArrowDown size={20} fill={text_color} />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="flex size-[50px] items-center justify-center rounded-[50%] border-1 bg-white">
          <CiSearch size={20} />
        </div>
        <div className="flex size-[50px] items-center justify-center rounded-[50%] border-1 bg-white">
          <FaCartShopping size={20} />
        </div>
      </div>
    </div>
  );
}
