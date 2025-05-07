import React, { ChangeEvent, FC } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Input from "@/components/v2/Input";
import { Product } from "@/types";
import { ModalHook } from "@/types/UseModal";

import ModalTitle from "../ModalTitle";

type Props = {
  modalController: ModalHook<{
    products: Product[];
    isEdit?: boolean | undefined;
  }>;
  setPromotionTag: (value: React.SetStateAction<string>) => void;
  promotionTag: string;
  promoteItemHandler: () => void;
  loading: boolean;
};
const PromoteItemsModal: FC<Props> = ({
  modalController,
  setPromotionTag,
  promoteItemHandler,
  loading,
  promotionTag,
}) => {
  return (
    <ConfirmationModal
      isOpen={modalController?.isOpen}
      onClose={() => {
        setPromotionTag("");
        modalController?.closeModal();
      }}
      size="3xl"
      placement="top"
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setPromotionTag("");
        }
        modalController.onOpenChange();
      }}
      confirmButtonCyLabel={"confirm_promote_item"}
      customTitle={
        <ModalTitle
          product={modalController?.modalData?.products[0]}
          showImage={modalController?.modalData?.products?.length === 1}
          title={
            modalController?.modalData?.isEdit
              ? "Edit promotion tag"
              : "Promote this item"
          }
          name={modalController?.modalData?.products
            ?.map((product) => product.name)
            ?.join(",")}
        />
      }
      successButtonLoader={loading}
      closeButtonLabel="Cancel"
      handleSubmit={promoteItemHandler}
      successButtonLabel={
        modalController?.modalData?.isEdit ? "Save" : "Promote"
      }
    >
      <div className="my-4">
        <div className="flex flex-col gap-4">
          <Input
            type="text"
            maxLength={20}
            showCharCountIndicator
            label="Promotion tag (Optional)"
            placeholder="Enter tag"
            value={promotionTag}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setPromotionTag(e.target.value);
            }}
            description={
              "This will be displayed on the promoted item on your app"
            }
            dataCyKey={"input_promotion_tag"}
          />
        </div>
      </div>
    </ConfirmationModal>
  );
};

export default PromoteItemsModal;
