import { Avatar, AvatarGroup } from "@nextui-org/react";
import getConfig from "next/config";
import React, { FC, useState } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import FilterableSelect from "@/components/v2/FilterableSelect";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import { Location, Product } from "@/types";
import { ModalHook } from "@/types/UseModal";

import ModalTitle from "../ModalTitle";
const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

type Props = {
  modalController: ModalHook<{ products: Product[] }>;
  markInStock: (location_ids?: string[]) => void;
  loading: boolean;
  locations: Location[];
};

const MarkItemsInStockModal: FC<Props> = ({
  modalController,
  loading,
  markInStock,
  locations,
}) => {
  const filteredLocations = useFilteredLocations(locations);
  const showAllLocationsOption = filteredLocations.length === locations.length;
  const [selectedLocations, setSelectedLocations] = useState<string[]>(() =>
    filteredLocations.length > 0 ? [filteredLocations[0].location_id] : [],
  );
  const [allLocations, setAllLocations] = useState(false);

  return (
    <ConfirmationModal
      isOpen={modalController?.isOpen}
      onClose={modalController?.closeModal}
      size="3xl"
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
            title={`Mark "${modalController?.modalData?.products[0].name}" ${
              modalController?.modalData?.products.length > 1
                ? `+${modalController?.modalData?.products.length - 1} item(s)`
                : ""
            } as in-stock`}
            product={modalController?.modalData?.products[0]}
          />

          {/* <ModalTitle
            showImage={false}
            name={`for "${modalController?.modalData?.products[0].name}" ${
              modalController?.modalData?.products.length > 1
                ? `+${modalController?.modalData?.products.length - 1} item(s)`
                : ""
            }`}
            title={"Manage stock"}
          /> */}
        </div>
      }
      successButtonLoader={loading}
      closeButtonLabel="Cancel"
      handleSubmit={() =>
        markInStock(allLocations ? undefined : selectedLocations)
      }
      successButtonLabel={"Save"}
    >
      <div className="my-4">
        <div className="">
          <span>
            Are you sure you want to mark this item as in-stock? This item will
            now be available in all selected locations.
          </span>
        </div>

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

export default MarkItemsInStockModal;
