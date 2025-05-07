import classNames from "classnames";
import React from "react";

import Title from "../../PageHeader";
import Spacer from "../../Spacer";
import Favorites from "./Favorites";
import GiftCard from "./GiftCard";
import Greetings from "./Greetings";
import HeroBackground from "./HeroBackground";
import OrderItAgain from "./OrderItAgain";
import Subscription from "./Subscription";
export default function SettingBlocks() {
  return (
    <>
      <Title
        content="App sections"
        className={classNames("text-xl font-medium text-[#202223] leading-6")}
      />
      <Title
        content="Turn on/off app sections to see how they look on your mobile app."
        className={classNames(
          "!text-sm font-normal text-[#202223] leading-6 font-sans",
        )}
      />
      <Spacer height={10} mdheight={30} />
      <div className="grid grid-cols-1 gap-4 overflow-y-auto">
        <div className="flex flex-col gap-[10px]">
          <HeroBackground />
          <Greetings />
          <Subscription />
          <OrderItAgain />
          <Favorites />
          <GiftCard />
        </div>
      </div>
    </>
  );
}
