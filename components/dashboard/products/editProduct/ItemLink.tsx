import { Link } from "@nextui-org/react";
import React, { FC } from "react";

import InfoBanner from "@/components/v2/InfoBanner";
import Input from "@/components/v2/Input";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useToast from "@/hooks/v2/useToast";

type Props = {
  productId: string;
};
const ItemLink: FC<Props> = ({ productId }) => {
  const { data: store } = useGetActiveStore();
  const toast = useToast();
  return (
    <div className="items-edit-modal-link flex w-full flex-col gap-3">
      <h1 className="font-medium">Item link</h1>
      <p className=" text-sm text-[#202223]">
        This link enables customers to deep-link to this item from anywhere
        within the mobile app
      </p>
      <Input
        isReadOnly
        id="item-link"
        variant="flat"
        color="default"
        className="bg-[#F6F6F7]"
        isDisabled={!store?.ios_bundle_id}
        value={`${store?.ios_bundle_id ?? ""}://product/${productId}`}
        endContent={
          <Link
            onClick={async () => {
              await navigator.clipboard.writeText(
                `${store?.ios_bundle_id ?? ""}://product/${productId}`,
              );
              toast.success("URL copied!");
            }}
            className="cursor-pointer  text-sm text-[#2C6ECB]"
          >
            Copy
          </Link>
        }
      />
      <div className="w-full">
        <InfoBanner filled message="Available for version 3.6 and higher." />
      </div>
    </div>
  );
};

export default ItemLink;
