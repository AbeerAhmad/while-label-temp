import { Divider } from "@nextui-org/react";
import React, { FC } from "react";

import Spinner from "@/components/v2/Spinner";
import { useGetSingleCoupon } from "@/hooks/queries/coupon/useCouponQuery";

import { Coupon } from "../../../types";
import Chip from "../../v2/Chip";

const CouponInfo: FC<{
  coupon: Coupon | undefined;
  couponStatus: { status: string; color: string } | undefined;
}> = ({ coupon, couponStatus }) => {
  const { data: couponDetail, isLoading } = useGetSingleCoupon(
    coupon?.coupon_id ?? "",
  );
  return (
    <div>
      <div className="flex w-full flex-col items-center justify-center gap-2 py-4">
        <h1 className="text-2xl font-medium"> {coupon?.code}</h1>
        <Chip
          size="sm"
          color="default"
          className={` capitalize ${String(couponStatus?.color)} text-xs`}
        >
          {couponStatus?.status}
        </Chip>
      </div>
      <Divider />
      {isLoading ? (
        <div className="flex h-[150px] items-center justify-center">
          <Spinner loading={true} size="lg" />
        </div>
      ) : (
        <div className="flex w-full items-center pt-6">
          <div className="flex w-full flex-col items-center justify-between gap-4">
            <div className="text-center">
              <h1 className="text-pd-gray-550">Usage count</h1>
              <h2 className="text-lg font-medium">
                {couponDetail?.usage_count}
              </h2>
            </div>
            <div className="text-center">
              <h1 className="text-pd-gray-550">Revenue generated</h1>
              <h2 className="text-lg font-medium">{couponDetail?.revenue}</h2>
            </div>
          </div>
          <div className="flex w-full flex-col items-center justify-between gap-4">
            <div className="text-center">
              <h1 className="text-pd-gray-550">No. of Customer</h1>
              <h2 className="text-lg font-medium">
                {couponDetail?.customers_count}
              </h2>
            </div>
            <div className="text-center">
              <h1 className="text-pd-gray-550">Total discount</h1>
              <h2 className="text-lg font-medium">
                {couponDetail?.total_discount}
              </h2>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponInfo;
