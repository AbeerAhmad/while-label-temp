import { Avatar, AvatarGroup } from "@nextui-org/react";
import getConfig from "next/config";
import React, { FC, useState } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import FilterableSelect from "@/components/v2/FilterableSelect";
import InfoBanner from "@/components/v2/InfoBanner";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import { Location, Product } from "@/types";
import { ModalHook } from "@/types/UseModal";

import ModalTitle from "../ModalTitle";
const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

type Props = {
  modalController: ModalHook<{ products: Product[] }>;
  markOutOfStock: ({
    location_ids,
    all_locations,
  }: {
    location_ids?: string[];
    all_locations?: boolean;
  }) => void;
  loading: boolean;
  locations: Location[];
};

const MarkItemsOutOfStockModal: FC<Props> = ({
  modalController,
  loading,
  markOutOfStock,
  locations,
}) => {
  const filteredLocations = useFilteredLocations(locations);
  const showAllLocationsOption = filteredLocations.length === locations.length;
  const [selectedLocations, setSelectedLocations] = useState<string[]>(() =>
    filteredLocations.length > 0 ? [filteredLocations[0].location_id] : [],
  );
  const [allLocations, setAllLocations] = useState(false);
  const isMobileDevice = useMediaQuery("(max-width: 768px)");

  return (
    <ConfirmationModal
      isOpen={modalController?.isOpen}
      onClose={modalController?.closeModal}
      size={isMobileDevice ? "full" : "3xl"}
      placement="top"
      onOpenChange={modalController.onOpenChange}
      customTitle={
        <div className="flex items-center gap-2">
          <AvatarGroup
            size="lg"
            radius="md"
            max={3}
            total={modalController?.modalData?.products?.length - 3}
          >
            {modalController?.modalData?.products?.map((product) => {
              return (
                <Avatar
                  key={product.product_id}
                  src={
                    product?.images?.find((image) => image?.primary)?.url ||
                    product?.images?.[0]?.url ||
                    product?.image?.url ||
                    PLACEHOLDER_IMG
                  }
                />
              );
            })}
          </AvatarGroup>
          <ModalTitle
            showImage={false}
            name={`for "${modalController?.modalData?.products[0].name}" ${
              modalController?.modalData?.products.length > 1
                ? `+${modalController?.modalData?.products.length - 1} item(s)`
                : ""
            }`}
            title={"Manage stock"}
          />
        </div>
      }
      successButtonLoader={loading}
      closeButtonLabel="Cancel"
      handleSubmit={() =>
        markOutOfStock({
          ...(selectedLocations.length > 0 && {
            location_ids: selectedLocations,
          }),
          all_locations: allLocations,
        })
      }
      successButtonLabel={"Save"}
    >
      <div className="my-4 flex flex-col gap-5">
        <InfoBanner message="This item will be marked as out-of-stock for the entirety of the current business day. It will be available from the next business day." />

        <div>
          <div className="mb-1">
            <span>Location</span>
          </div>
          <div>
            <FilterableSelect
              useSelectStyle
              buttonLabel="Select location"
              aria-label="All locations"
              selectionMode="multiple"
              data={filteredLocations.map((l) => ({
                key: l.location_id,
                label: l.name,
                value: l.name,
              }))}
              showSearchBar={false}
              triggerScaleOnOpen={false}
              placement="bottom"
              selectAllOption={
                showAllLocationsOption ? "All locations" : undefined
              }
              popoverContentClassName="w-[80vw] sm:w-[90vw] md:w-[100vw] sm:max-w-[43rem]"
              onSelectionChange={(keys: string[]) => {
                setAllLocations(keys.length === locations.length);
                setSelectedLocations(keys);
              }}
              defaultSelectedKeys={[filteredLocations.at(0)?.location_id ?? ""]}
            />
          </div>
        </div>
      </div>
    </ConfirmationModal>
  );
};

export default MarkItemsOutOfStockModal;
