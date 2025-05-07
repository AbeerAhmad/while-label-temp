import React, { ReactNode } from "react";

import { useAdvanceLayout } from "../../../../hooks/useAdvanceLayout";
interface Props {
  children: ReactNode;
}
export default function HeroBackgroundUi({ children }: Props) {
  const { theme } = useAdvanceLayout();
  const background_color = theme?.components?.hero_background?.background_color;
  const back_image = theme?.components?.hero_background?.back_image;
  const type = theme?.components?.hero_background.type;

  return (
    <div
      style={{
        backgroundColor: type === "color" ? background_color : "transparent",
        backgroundImage: type === "image" ? `url(${back_image})` : "none",
      }}
      className={`h-[223px] rounded-b-[50px]`}
    >
      {children}
    </div>
  );
}
