import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/router";
import React, { FC, useState } from "react";
import { MdKeyboardBackspace } from "react-icons/md";

import { LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useGetAllAdminGiftCards } from "@/hooks/queries/admin/useGiftCardQuery";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { Gift, Store } from "@/types";
import { getFromLocalStorage } from "@/utils";

import Title from "../PageHeader";
import Table from "../Table";
import Chip from "../v2/Chip";
import FilterableSelect from "../v2/FilterableSelect";

type GiftType = Gift & {
  code: string;
};

interface DataType extends GiftType {
  name?: string;
  action?: () => void;
}

type TableHeading = { name: keyof DataType; displayName: string };

const GiftCards: FC = () => {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [selectedGiftTypeFilter, setSelectedGiftTypeFilter] = useState("");
  const [selectedStoreFilter, setSelectedStoreFilter] = useState("");
  const { data, isLoading, isPlaceholderData } = useGetAllAdminGiftCards(
    page,
    selectedStoreFilter,
    selectedGiftTypeFilter,
  );
  const skeleton = useSkeleton();

  const stores = getFromLocalStorage<Store[]>(sessionConfig.stores);

  const storesFilterData =
    stores?.map((store) => {
      return {
        label: store.name,
        value: store.name,
        key: store.store_id,
      };
    }) ?? [];
  const giftTypeFilters = [
    {
      label: "Redeemed",
      value: "Redeemed",
      key: "true",
    },
    {
      label: "Not Redeemed",
      value: "Not Redeemed",
      key: "false",
    },
  ];

  const tableHead: TableHeading[] = [
    { name: "recipient_info", displayName: "Recipient" },
    { name: "recipient", displayName: "Recipient email" },
    { name: "code", displayName: "Gift card number" },
    { name: "amount_in_cents", displayName: "Amount" },
    { name: "sender", displayName: "Sender" },
    { name: "store_id", displayName: "Store" },
    { name: "created_at", displayName: "Sent at" },
    { name: "redeemed", displayName: "Status" },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MdKeyboardBackspace
            className="rounded-full border p-1 hover:cursor-pointer"
            size={30}
            onClick={() => router.push("/admin/stores")}
          />
          <Title content="Gift Cards" />
        </div>
      </div>
      <div className="mb-4 flex w-full items-center gap-4">
        <div className="w-1/5">
          <FilterableSelect
            useSelectStyle
            buttonLabel="All Gift Cards"
            aria-label="Gift card types"
            data={giftTypeFilters}
            showSearchBar={false}
            selectAllOption="All Gift Cards"
            onSelectionChange={(keys: string[]) => {
              keys.length === 1
                ? setSelectedGiftTypeFilter(keys[0])
                : setSelectedGiftTypeFilter("");
            }}
          />
        </div>
        <div className="w-1/5">
          <FilterableSelect
            useSelectStyle
            buttonLabel="All stores"
            aria-label="Gift stores types"
            data={storesFilterData}
            selectionMode="single"
            selectAllOption="All stores"
            onSelectionChange={(keys: string[]) => {
              keys.length === 1
                ? setSelectedStoreFilter(keys[0])
                : setSelectedStoreFilter("");
            }}
          />
        </div>
      </div>
      {isLoading ? (
        skeleton.list()
      ) : (
        <Table<DataType, GiftType>
          fields={tableHead}
          tableData={data?.gifts ?? []}
          isLoading={isPlaceholderData}
          total={data?.total_gifts}
          customHeaderBg="bg-[#EBEEF8]"
          limit={LIMIT}
          keyId="sender_id"
          paginationAction={setPage}
          showOrdering
          builder={(field, data) => {
            switch (field.name) {
              case "recipient_info":
                return (
                  <p className="font-semibold">
                    {`${String(data.recipient_info?.first_name)} ${String(
                      data?.recipient_info?.last_name,
                    )}` || ""}
                  </p>
                );
              case "recipient":
                return (
                  <p className="font-semibold">
                    {`${String(data?.recipient_info?.email)}` || ""}
                  </p>
                );
              case "code":
                return <p className="">{data?.code}</p>;
              case "amount_in_cents":
                return (
                  <div className="capitalize">
                    <span>{Number(data?.amount_in_cents / 100)}</span>
                  </div>
                );
              case "sender":
                return (
                  <div className="capitalize">
                    <span>
                      {data?.sender?.first_name
                        ? `${data?.sender?.first_name} ${
                            data?.sender?.last_name ?? ""
                          }`
                        : data?.sender?.email}
                    </span>
                  </div>
                );
              case "store_id":
                return (
                  <div className="capitalize">
                    {
                      stores?.find(
                        (store) => store?.store_id === data?.store_id,
                      )?.name
                    }
                  </div>
                );
              case "created_at":
                return (
                  <p className="">
                    {formatDistanceToNow(new Date(data?.created_at), {
                      includeSeconds: true,
                    })}{" "}
                    ago
                  </p>
                );
              case "redeemed":
                return (
                  <div className="pr-2">
                    {data?.redeemed ? (
                      <Chip className="bg-[#AEE9D1]">Redeemed</Chip>
                    ) : (
                      <Chip className="bg-[#FFD79D]">Not Redeemed</Chip>
                    )}{" "}
                  </div>
                );
            }
          }}
        />
      )}
    </div>
  );
};

export default GiftCards;
