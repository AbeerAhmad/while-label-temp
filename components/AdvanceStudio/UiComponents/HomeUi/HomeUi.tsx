import React from "react";

import Spacer from "../../../Spacer";
import Discount from "../Discount";
import FavouriteCard from "./FavouriteCard";
import GiftCardUi from "./GiftCardUi";
import HeroBackgroundUi from "./HeroBackgroundUi";
import LogoSection from "./LogoSection";
import OrderItAgainUi from "./OrderItAgainUi";
import ProductCard from "./ProductCard";
import ProductImage from "./ProductImage";
import SubscriptionUi from "./SubscriptionUi";
import TopCard from "./TopCard";

export default function HomeUi() {
  return (
    <div>
      <HeroBackgroundUi>
        <div className="h-[30px]"></div>
        <LogoSection />
        <TopCard />
      </HeroBackgroundUi>
      <div className="mt-[70px] flex flex-col gap-5 px-4">
        <ProductCard />
        <SubscriptionUi />
        <OrderItAgainUi />
        <Discount />
        <ProductImage />
        <FavouriteCard />
        <GiftCardUi />
        <Spacer height={10} mdheight={30} />
      </div>
    </div>
  );
}
