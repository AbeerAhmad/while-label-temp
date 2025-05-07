import { Divider, DropdownItem } from "@nextui-org/react";
import React, { ChangeEvent, FC, useState } from "react";

import Checkbox from "@/components/v2/Checkbox";
import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Dropdown from "@/components/v2/Dropdown";
import Input from "@/components/v2/Input";
import sessionConfig from "@/config/session";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import { User } from "@/types";
import { ModifierGroup, ModifiersQuantityLimitType } from "@/types/Product";
import { getFromLocalStorage } from "@/utils";

type Props = {
  modifiersList: ModifierGroup[];
  hiddenModifiers: string[];
  modifiersQuantityLimit: ModifiersQuantityLimitType | undefined;
  setFieldValue: (field: string, value: any) => void;
};

const ItemModifiers: FC<Props> = ({
  modifiersList,
  hiddenModifiers,
  modifiersQuantityLimit,
  setFieldValue,
}) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const [modifierQuantity, setModifierQuantity] = useState(
    modifiersQuantityLimit ?? { enabled: false, modifiers_lists: [] },
  );
  const updateModifiersPermissions = hasPermission("modifiers:update");
  const modalController = useModal<ModifierGroup>();

  return (
    <div className="items-edit-modal-modifiers w-full">
      <h1 className="font-medium">Modifiers</h1>
      <div className="flex flex-col gap-2">
        {modifiersList?.map((modifier, index) => {
          return (
            <div key={modifier.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
                <div className="flex w-1/2 flex-wrap items-center gap-2">
                  <h1 className=" break-words text-sm text-[#202223]">
                    {modifier.name}
                  </h1>
                  {modifiersQuantityLimit?.modifiers_lists?.some(
                    (m) => m.modifier_list_id === modifier.id,
                  ) && <Chip size="sm">Quantity selector enabled</Chip>}
                </div>
                <div className="w-2/5">
                  <Checkbox
                    isDisabled={!updateModifiersPermissions}
                    classNames={{
                      label: "text-sm text-[#202223]",
                    }}
                    isSelected={hiddenModifiers?.includes(modifier?.id)}
                    onValueChange={() => {
                      if (hiddenModifiers?.includes(modifier?.id)) {
                        setFieldValue(
                          "hiddenModifiers",
                          hiddenModifiers?.filter((id) => id !== modifier?.id),
                        );
                      } else {
                        setFieldValue("hiddenModifiers", [
                          ...hiddenModifiers,
                          modifier?.id,
                        ]);
                      }
                    }}
                  >
                    Hide from this item
                  </Checkbox>
                </div>
                <Dropdown iconSize={25}>
                  <DropdownItem
                    onPress={() => {
                      modalController.openModal(modifier);
                    }}
                  >
                    Customize
                  </DropdownItem>
                </Dropdown>
              </div>
              {index !== modifiersList.length - 1 && <Divider />}
            </div>
          );
        })}
      </div>
      <ConfirmationModal
        isOpen={modalController?.isOpen}
        onClose={modalController?.closeModal}
        size="3xl"
        placement="auto"
        onOpenChange={modalController.onOpenChange}
        customTitle={
          <div>
            <h1 className="text-lg font-medium">Customize Modifier</h1>
            <h3 className="text-sm font-normal text-pd-gray-550">
              {modalController?.modalData?.name ?? ""}
            </h3>
          </div>
        }
        closeButtonLabel="Cancel"
        handleSubmit={() => {
          setFieldValue("modifiersQuantityLimit", {
            enabled: modifierQuantity.modifiers_lists.length > 0,
            modifiers_lists: modifierQuantity.modifiers_lists,
          });
          modalController.closeModal();
        }}
        successButtonLabel="Save"
      >
        <div className="flex flex-col gap-5 py-4">
          <div>
            <Checkbox
              isSelected={modifierQuantity?.modifiers_lists?.some(
                (m) => m.modifier_list_id === modalController.modalData?.id,
              )}
              onValueChange={(checked) => {
                if (checked) {
                  setModifierQuantity({
                    ...modifierQuantity,
                    modifiers_lists: [
                      ...(modifierQuantity?.modifiers_lists ?? []),
                      {
                        modifier_list_id: modalController?.modalData?.id,
                        quantity: 1,
                      },
                    ],
                  });
                } else {
                  setModifierQuantity({
                    ...modifierQuantity,
                    modifiers_lists: modifierQuantity.modifiers_lists?.filter(
                      (m) =>
                        m.modifier_list_id !== modalController?.modalData?.id,
                    ),
                  });
                }
              }}
            >
              <h2 className="text-sm">Enable modifier quantity selector</h2>
            </Checkbox>
            <p className="pl-[1.65rem] text-sm text-pd-gray-550">
              Customers will be able to add multiple single modifier
            </p>
          </div>
          {modifierQuantity?.modifiers_lists?.some(
            (m) => m.modifier_list_id === modalController.modalData?.id,
          ) && (
            <>
              <Divider />
              <Input
                name="modifier quantity limit"
                type="number"
                min={1}
                label="Modifier quantity limit"
                placeholder="Enter modifier quantity limit"
                value={
                  modifierQuantity?.modifiers_lists
                    ?.find(
                      (m) =>
                        m.modifier_list_id === modalController.modalData?.id,
                    )
                    ?.quantity?.toString() ?? "1"
                }
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setModifierQuantity({
                    ...modifierQuantity,
                    modifiers_lists: modifierQuantity.modifiers_lists.map(
                      (modifierGroup) =>
                        modifierGroup.modifier_list_id ===
                        modalController.modalData.id
                          ? {
                              ...modifierGroup,
                              quantity: parseInt(e.target.value),
                            }
                          : modifierGroup,
                    ),
                  })
                }
              />
            </>
          )}
        </div>
      </ConfirmationModal>
    </div>
  );
};

export default ItemModifiers;
