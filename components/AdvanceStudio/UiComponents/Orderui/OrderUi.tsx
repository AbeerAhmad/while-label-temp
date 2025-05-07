import React from "react";

import NavSection from "./NavSection";
import ProductWithCategories from "./ProductWithCategories";

export default function OrderUi() {
  return (
    <>
      <div className="h-[40px]"></div>
      <div className="flex flex-col gap-3 px-6">
        <NavSection />
        <ProductWithCategories />
      </div>
    </>
  );
}
