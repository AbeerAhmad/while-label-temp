import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import React from "react";
import { IoMdQrScanner } from "react-icons/io";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";

export default function LogoSection() {
  const { theme, appInfo, i18n } = useAdvanceLayout();
  const text_color = theme?.components?.hero_background?.text_color;
  const { data: store } = useGetActiveStore();

  return (
    <div className="flex justify-between px-5 pt-5">
      {appInfo?.logo_url ? (
        <Image
          as={NextImage}
          src={appInfo?.logo_url}
          alt="eye icon"
          width={50}
          height={50}
          style={{
            cursor: "pointer",
          }}
          loading="lazy"
          className="rounded-[50%]"
        />
      ) : (
        <div className="flex size-[50px] items-center justify-center rounded-[50%] bg-white">
          Logo
        </div>
      )}

      <div className="w-[200px] ">
        <p
          className={`text-center text-sm font-normal`}
          style={{ color: text_color }}
        >
          {i18n("Location")}
        </p>
        <div className="flex items-center justify-center gap-1">
          <p
            className={`text-center text-sm font-medium`}
            style={{ color: text_color }}
          >
            {store?.name}
          </p>

          <MdOutlineKeyboardArrowDown size={20} fill={text_color} />
        </div>
      </div>
      <div className="flex size-[50px] items-center justify-center rounded-[50%] bg-white">
        <IoMdQrScanner size={20} />
      </div>
    </div>
  );
}
