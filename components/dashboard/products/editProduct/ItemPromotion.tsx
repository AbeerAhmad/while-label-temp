import React, { ChangeEvent, FC } from "react";

import Input from "@/components/v2/Input";
import Switch from "@/components/v2/Switch";

type Props = {
  promoted: boolean;
  promotionText: string;
  setFieldValue: (field: string, value: any) => void;
};

const ItemPromotion: FC<Props> = ({
  promoted,
  promotionText,
  setFieldValue,
}) => {
  return (
    <div className="items-edit-modal-promotion w-full">
      <h1 className="font-medium">Promotion</h1>
      <div className="flex items-center justify-between py-2">
        <p className="text-sm">Promote this item on the mobile app</p>
        <Switch
          isSelected={promoted}
          onValueChange={(value) => {
            setFieldValue("promoted", value);
          }}
        />
      </div>
      <Input
        type="text"
        maxLength={20}
        showCharCountIndicator
        label="Promotion tag (Optional)"
        placeholder="Enter tag"
        value={promotionText ?? ""}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          setFieldValue("promotionText", e.target.value);
        }}
        description={"This will be displayed on the promoted item on your app"}
        dataCyKey={"input_promotion_tag"}
      />
    </div>
  );
};

export default ItemPromotion;
