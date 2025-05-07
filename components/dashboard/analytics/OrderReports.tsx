import React, { FC, useMemo } from "react";

import PercentageChangeIndicator from "@/components/PercentageChangeIndicator";
import ProgressBar from "@/components/ProgressBar";
import { OrderAnalyticsResponse } from "@/types";
import { isNullOrEmpty } from "@/utils";

const OrderAnalytics: FC<{
  data?: OrderAnalyticsResponse;
  interval: string;
}> = ({ data, interval }) => {
  const pickupOrdersPercentage = useMemo(() => {
    if (!data?.regular_checkout_orders?.count) {
      return 0;
    }
    return (
      (+(data?.regular_checkout_orders?.pickup_orders_size ?? 0) /
        (data?.regular_checkout_orders?.count ?? 0)) *
      100
    );
  }, [
    data?.regular_checkout_orders?.pickup_orders_size,
    data?.regular_checkout_orders?.count,
  ]);
  const deliveryOrdersPercentage = useMemo(() => {
    if (!data?.regular_checkout_orders?.count) return 0;
    return (
      (+(data?.regular_checkout_orders?.delivery_orders_size ?? 0) /
        (data?.regular_checkout_orders?.count ?? 0)) *
      100
    );
  }, [
    data?.regular_checkout_orders?.delivery_orders_size,
    data?.regular_checkout_orders?.count,
  ]);

  if (!data || !data.regular_checkout_orders) {
    return null;
  }

  return (
    <div>
      <div className="flex flex-col gap-5">
        <div className="grid grid-flow-row-dense grid-cols-1 gap-4 rounded-lg border border-[#E1E3E5] p-5 md:grid-cols-3">
          <div className="flex flex-col gap-3 border-b pb-5 md:border-b-0 md:border-r md:pb-0">
            <div className="flex flex-col  flex-wrap justify-between px-5 md:flex-row md:pl-0 md:pr-[38px]">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/money-recive-green.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
              <div className="flex flex-col">
                {!isNullOrEmpty(data?.regular_checkout_orders?.total_spent) ? (
                  <span className="text-[28px] font-semibold">
                    {data?.regular_checkout_orders.total_spent}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Total app revenue
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/money-recive-green.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
            </div>
            {Number.isFinite(
              +data?.regular_checkout_orders?.percentage_change,
            ) &&
              +data?.regular_checkout_orders?.percentage_change !== 0 && (
                <div className="pl-[38px] md:pl-0">
                  <PercentageChangeIndicator
                    percentageChange={
                      data?.regular_checkout_orders.percentage_change
                    }
                    interval={interval}
                  />
                </div>
              )}
          </div>

          <div className="flex flex-col gap-3 border-b p-5 md:border-b-0 md:border-r md:px-[38px] md:py-0">
            <div className="flex flex-col flex-wrap justify-between md:flex-row">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/shopping-cart.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
              <div className="flex flex-col">
                {+data?.regular_checkout_orders?.count > 0 ? (
                  <span className="text-[28px] font-semibold">
                    {data?.regular_checkout_orders.count}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">Total orders</span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/shopping-cart.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
            </div>
            {Number.isFinite(
              +data?.regular_checkout_orders?.percentage_change,
            ) &&
              +data?.regular_checkout_orders?.percentage_change !== 0 && (
                <PercentageChangeIndicator
                  percentageChange={
                    data?.regular_checkout_orders.percentage_change
                  }
                  interval={interval}
                />
              )}
          </div>

          <div className="flex flex-col gap-3 px-5 md:px-[38px]">
            <div className="flex flex-col flex-wrap justify-between md:flex-row">
              <div className="mb-3 flex max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:hidden">
                <img
                  src="/svg/money-add.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
              <div className="flex flex-col">
                {!isNullOrEmpty(
                  data?.regular_checkout_orders?.avg_amount_spent,
                ) ? (
                  <span className="text-[28px] font-semibold">
                    {data?.regular_checkout_orders.avg_amount_spent}
                  </span>
                ) : (
                  <span className="text-[#8C9196]">
                    No data to show at the moment.
                  </span>
                )}
                <span className="text-[16px] text-[#202223]">
                  Average order amount
                </span>
              </div>
              <div className="hidden max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow md:flex">
                <img
                  src="/svg/money-add.svg"
                  height={44}
                  width={44}
                  alt="money"
                />
              </div>
            </div>
            {Number.isFinite(
              +data?.regular_checkout_orders.percentage_change,
            ) &&
              +data?.regular_checkout_orders.percentage_change !== 0 && (
                <PercentageChangeIndicator
                  percentageChange={
                    data?.regular_checkout_orders.percentage_change
                  }
                  interval={interval}
                />
              )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E1E3E5] p-5">
          <div className="flex flex-col gap-[5px]">
            <span className="text-[16px] text-[#6D7175]">
              Fulfillment order size
            </span>
            <div className="flex flex-col gap-[10px]">
              <div className="flex flex-col gap-[28px] border-b pb-5 md:mb-0 md:flex-row md:items-center md:border-b-0">
                <div className="max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow">
                  <img
                    src="/svg/shop-outline.svg"
                    height={44}
                    width={44}
                    alt=""
                  />
                </div>
                <ProgressBar
                  completed={pickupOrdersPercentage}
                  bgcolor="#0171EA"
                  height={16}
                  floatingLabel={
                    +data.regular_checkout_orders.pickup_orders_size
                      ? `${data.regular_checkout_orders.pickup_orders_size} orders`
                      : undefined
                  }
                />

                <div>
                  <span className="text-2xl font-medium">
                    {data.regular_checkout_orders.pickup_orders_amount}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-[28px] pt-5 md:flex-row md:items-center md:pt-0">
                <div className="max-h-[44px] min-h-[44px] min-w-[44px] max-w-[44px] rounded-[12px] p-[10px] shadow">
                  <img
                    src="/svg/truck-fast.svg"
                    height={44}
                    width={44}
                    alt=""
                  />
                </div>
                <ProgressBar
                  completed={deliveryOrdersPercentage}
                  bgcolor="#F87A0D"
                  height={16}
                  floatingLabel={
                    +data.regular_checkout_orders.delivery_orders_size
                      ? `${data.regular_checkout_orders.delivery_orders_size} orders`
                      : undefined
                  }
                />

                <div>
                  <span className="text-2xl font-medium">
                    {data.regular_checkout_orders.delivery_orders_amount}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-[28px] text-center md:items-center">
                <div className="md:mr-[44px]"></div>
                <div className="flex items-center gap-[10px]">
                  <div className="size-[10px] rounded-full bg-[#0171EA]" />
                  <span className="text-[#6D7175]">Pickup</span>
                </div>
                <div className="flex items-center gap-[10px]">
                  <div className="size-[10px] rounded-full bg-[#F87A0D]" />
                  <span className="text-[#6D7175]">Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderAnalytics;
