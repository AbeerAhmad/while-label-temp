import { cn } from "@nextui-org/react";
import React, { ReactNode, useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { HiCake } from "react-icons/hi";

import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import { DEBOUNCE_TIME, DISCOUNT_TYPE } from "@/config/constants";
import { useGetCoupons } from "@/hooks/queries/coupon/useCouponQuery";
import useDebounce from "@/hooks/useDebounce";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { Coupon } from "@/types";

import Button from "../../v2/Button";
import Chip from "../../v2/Chip";
import SearchBar from "../../v2/SearchBar";
import Table from "../../v2/Table";

type couponsTableType = {
  key: string;
  code: string;
  discount: string;
  status: ReactNode;
  type: ReactNode;
  selection: ReactNode;
};

const couponsTableColumns = [
  {
    key: "selection",
    label: "",
  },
  {
    key: "code",
    label: "Code",
  },
  {
    key: "discount",
    label: "Discount",
  },
  {
    key: "status",
    label: "Status",
  },
  {
    key: "type",
    label: "Type",
  },
];

type Props = {
  selectedCouponId: string;
  setSelectedCouponId: (coupon: string) => void;
};
export default function SelectCouponCode({
  selectedCouponId,
  setSelectedCouponId,
}: Props) {
  const [couponsTableData, setCouponsTableData] = useState<couponsTableType[]>(
    [],
  );

  const [couponNameFilter, setCouponNameFilter] = useState("");

  const [showSearchBar, setShowSearchBar] = useState(false);
  const [orderBy, setOrderBy] = useState<"asc" | "desc">("desc");

  const skeleton = useSkeleton();
  const debouncedCouponSearch = useDebounce(couponNameFilter, DEBOUNCE_TIME);
  const {
    data: couponsList,
    isLoading: loading,
    isPlaceholderData,
  } = useGetCoupons(debouncedCouponSearch, orderBy, "active", "birthday");

  const coupons = couponsList?.coupons || [];
  const getCouponStatus = (coupon: Coupon | undefined) => {
    const hasExpired =
      coupon?.expires_at && new Date(coupon?.expires_at).getTime() < Date.now();

    if (hasExpired) return { status: "expired", color: "bg-[#FED3D1]" };
    if (coupon?.active) return { status: "active", color: "bg-[#AEE9D1]" };
    if (!coupon?.active)
      return { status: "deactivated", color: "bg-[#FFD79D]" };
  };

  useEffect(() => {
    if (coupons) {
      const tableData: couponsTableType[] = coupons.map((coupon: Coupon) => {
        const couponStatus = getCouponStatus(coupon);
        return {
          key: coupon?.coupon_id ?? "",
          code: coupon.code,
          discount:
            coupon.amount_type === DISCOUNT_TYPE.PERCENTAGE
              ? `${String(coupon.amount)}%`
              : String(Number(coupon?.amount) / 100),
          selection: (
            <div>
              <Radio value={coupon.coupon_id ?? ""} />
            </div>
          ),
          status: (
            <Chip
              size="sm"
              color="default"
              className={` capitalize ${String(couponStatus?.color)} text-xs`}
            >
              {couponStatus?.status}
            </Chip>
          ),
          type: (
            <div className="flex justify-start">
              {coupon?.is_birthday ? (
                <div className="flex items-center justify-center gap-1 rounded-md bg-[#E4E5E7] p-1">
                  <HiCake size={20} />
                  <p className="pt-1 text-sm">Birthday</p>
                </div>
              ) : (
                <p>Regular</p>
              )}
            </div>
          ),
        };
      });
      setCouponsTableData(tableData);
    }
  }, [coupons]);
  return (
    <div className="flex w-full flex-col items-center justify-center pb-6 pt-4">
      <div className="w-full md:w-[52rem]">
        <div className="flex w-full flex-col gap-2">
          <div className="rounded-md bg-white pt-2">
            <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
              {!showSearchBar && (
                <div className="flex gap-2">
                  <p>Showing only active coupons</p>
                </div>
              )}

              <div
                className={cn(
                  {
                    "w-full": showSearchBar,
                  },
                  "flex gap-2",
                )}
              >
                <div
                  className={cn({
                    "w-full": showSearchBar,
                  })}
                >
                  <SearchBar
                    placeholder="Search coupon"
                    setActionButton={setShowSearchBar}
                    actionButton={showSearchBar}
                    showActionButton={true}
                    handler={setCouponNameFilter}
                  />
                </div>
                <Button
                  variant="bordered"
                  color="default"
                  size="md"
                  className="min-w-12 gap-0 rounded-md border-1 border-pd-gray-350 px-1 text-black"
                  onClick={() => {
                    orderBy === "desc" ? setOrderBy("asc") : setOrderBy("desc");
                  }}
                >
                  <BiSortAlt2 color="#5C5F62" size={22} />
                </Button>
              </div>
            </div>

            {loading ? (
              skeleton.list()
            ) : (
              <RadioGroup
                value={selectedCouponId}
                onChange={(e) => {
                  setSelectedCouponId(e.target.value);
                }}
              >
                <Table
                  className="overflow-x-auto"
                  removeWrapper
                  baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
                  thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
                  columns={couponsTableColumns}
                  rows={couponsTableData}
                  isLoading={isPlaceholderData}
                  total={couponsList?.total}
                  selectionMode="single"
                  onSelectionChange={(keys) => {
                    if (keys) {
                      const selectedKey = Array.from(keys)[0] ?? "";
                      setSelectedCouponId(selectedKey as string);
                    }
                  }}
                />
              </RadioGroup>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
