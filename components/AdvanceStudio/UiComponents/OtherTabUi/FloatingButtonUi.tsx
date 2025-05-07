import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import React from "react";

import { useAdvanceLayout } from "../../../../hooks/useAdvanceLayout";
import ShoppingCartSvg from "../../../dashboard/appCustomization/svg/ShoppingCartSvg";

export default function FloatingButtonUi() {
  const { theme } = useAdvanceLayout();
  return (
    <div className="relative h-full min-w-max">
      <Image
        src={"/app-customization/FloatingButton.png"}
        width={350}
        height={650}
        alt="iphone-frame"
        className="object-contain"
        as={NextImage}
      />
      <div className="absolute bottom-[8.7rem] left-[3.4rem] z-10 w-60 ">
        <div
          style={{
            backgroundColor: theme.components.floating_button.background_color,
          }}
          className="flex h-10 w-full flex-col items-center justify-center gap-2 rounded-full "
        >
          <div className="flex w-[90%] items-center justify-between">
            <ShoppingCartSvg
              color={theme.components.floating_button.icon_color}
            />
            <p
              style={{
                color: theme.components.floating_button.text_color,
              }}
              className="text-[0.93656rem]"
            >
              {theme?.components?.floating_button?.button_text ?? "View Cart"}
            </p>
            <p
              style={{
                color: theme.components.floating_button.text_color,
              }}
              className="text-[0.93656rem]"
            >
              1
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
