import { cn, DropdownItem, Link } from "@nextui-org/react";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, ReactNode, useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";

import Button from "@/components/v2/Button";
import DateRangePicker from "@/components/v2/DateRangePicker";
import Dropdown from "@/components/v2/Dropdown";
import SearchBar from "@/components/v2/SearchBar";
import Table from "@/components/v2/Table";
import { DEBOUNCE_TIME, LIMIT } from "@/config/constants";
import { useGetAllGiftsByCount } from "@/hooks/queries/gifts/useGiftsQuery";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { GiftCountType } from "@/types";
import { getErrorMessage } from "@/utils";

import GiftCardBySenderDetails from "./GiftCardBySenderDetails";

type GiftCardTransactionsTableType = {
  key: string;
  sender: string;
  phone: string;
  sent_count: string;
  menu: ReactNode;
};

const giftCardTransactionsTableColumns = [
  {
    key: "sender",
    label: "Sender",
  },
  {
    key: "phone",
    label: "Phone No.",
  },
  {
    key: "sent_count",
    label: "Number of Gift Cards send",
  },
  {
    key: "menu",
    label: "",
  },
];

const GiftCardTransactions: FC = () => {
  const skeleton = useSkeleton();

  const [page, setPage] = useState(0);
  const [orderBy, setOrderBy] = useState<"asc" | "desc">("desc");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showSearchBar, setShowSearchBar] = useState(false);

  const giftCardSenderDetailsController = useModal<{ data: GiftCountType }>();
  const [customerNameFilter, setCustomerNameFilter] = useState("");
  const debouncedCustomerSearch = useDebounce(
    customerNameFilter,
    DEBOUNCE_TIME,
  );

  const { data, isLoading, isPlaceholderData, isError, error } =
    useGetAllGiftsByCount(
      page,
      orderBy,
      debouncedCustomerSearch,
      startDate,
      endDate,
    );

  const [giftCardTransactionsTableData, setGiftCardTransactionsTableData] =
    useState<GiftCardTransactionsTableType[]>([]);

  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    if (data?.gifts) {
      setGiftCardTransactionsTableData(
        data.gifts.map((value) => {
          return {
            key: value.sender_id,
            sender: value.sender_name,
            phone: value.phone,
            sent_count: value.gift_count,
            menu: (
              <div className="flex justify-end pr-3">
                <Dropdown>
                  <DropdownItem
                    onPress={() => {
                      giftCardSenderDetailsController.openModal({
                        data: value,
                      });
                    }}
                  >
                    View details
                  </DropdownItem>
                </Dropdown>
              </div>
            ),
          };
        }),
      );
    }
  }, [data]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="w-full p-4">
      <div className="mt-2 flex items-center gap-4 border border-[#E1E3E5] bg-white">
        <Link
          className=" flex h-full cursor-pointer items-center gap-3 py-4 pl-3"
          onClick={() => router.push(`/dashboard/gift-cards`)}
        >
          <div>
            <Image
              width={25}
              height={25}
              src={"/svg/back-button-exit.svg"}
              alt="exit"
            />
          </div>
          <h1 className="text-black">Back</h1>
        </Link>
        <h3 className=" border-l border-[#E1E3E5] py-4 pl-4 text-2xl font-medium">
          Gift card transactions
        </h3>
      </div>

      <div className="rounded-md bg-white py-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          {!showSearchBar && (
            <div className="flex flex-1 flex-wrap items-center gap-3 sm:flex-nowrap md:w-[30%] md:flex-none">
              <div className="w-32">
                <DateRangePicker
                  startDate={startDate}
                  endDate={endDate}
                  setStartDate={setStartDate}
                  setEndDate={setEndDate}
                />
              </div>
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
                placeholder="Search customer"
                setActionButton={setShowSearchBar}
                actionButton={showSearchBar}
                showActionButton={true}
                handler={setCustomerNameFilter}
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
        {isLoading ? (
          skeleton.list()
        ) : (
          <Table
            className="overflow-x-auto"
            removeWrapper
            columns={giftCardTransactionsTableColumns}
            rows={giftCardTransactionsTableData}
            total={data?.total_gifts}
            limit={LIMIT}
            isLoading={isPlaceholderData}
            paginationAction={setPage}
            showPagination={true}
          />
        )}
      </div>
      {giftCardSenderDetailsController.isOpen && (
        <GiftCardBySenderDetails
          giftCardSenderDetailsController={giftCardSenderDetailsController}
        />
      )}
    </div>
  );
};

export default GiftCardTransactions;
