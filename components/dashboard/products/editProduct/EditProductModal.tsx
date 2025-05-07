import { Button, Divider } from "@nextui-org/react";
import { Formik, FormikHelpers } from "formik";
import React, { Dispatch, FC, SetStateAction } from "react";

import FilterableSelect from "@/components/v2/FilterableSelect";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import TextArea from "@/components/v2/TextArea";
import sessionConfig from "@/config/session";
import { useUpdateProduct } from "@/hooks/mutations/products/useProductMutation";
import useGetCategories from "@/hooks/queries/categories/useGetCategories";
import { useMediaQuery } from "@/hooks/v2/useMediaQuery";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { Product, User } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { getFromLocalStorage } from "@/utils";
import useModal from "@/hooks/v2/useModal";
import ItemImages from "./ItemImages";
import ItemLink from "./ItemLink";
import ItemModifiers from "./ItemModifiers";
import ItemPromotion from "./ItemPromotion";
import ItemTags from "./ItemTags";
import Image from "next/image";
import AiModal from "@/components/AiModal";
import AiButton from "@/components/AiButton";
import { descriptors } from "chart.js/dist/core/core.defaults";

type props = {
  controller: ModalHook;
  selectedProduct: Product;
  setSelectedProducts: Dispatch<SetStateAction<Product[]>>;
};

const EditProductModal: FC<props> = ({
  controller,
  setSelectedProducts,
  selectedProduct,
}) => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { hasPermission } = usePermissions(user);
  const updateProductsPermissions = hasPermission("products:update");
  const isMobileDevice = useMediaQuery("(max-width: 768px)");
  const { data } = useGetCategories({});
  const toast = useToast();
  const updateProduct = useUpdateProduct();
  const initialValues = {
    name: selectedProduct.name ?? "",
    description: selectedProduct.description ?? "",
    categoryId: selectedProduct.category_id ?? null,
    tags: selectedProduct.tags ?? [],
    hiddenModifiers: selectedProduct.hidden_modifiers ?? [],
    promoted: selectedProduct.promoted ?? false,
    promotionText: selectedProduct.promotion_text ?? "",
    modifiersQuantityLimit: selectedProduct.modifiers_quantity_limit,
  };
  const aiGeneratorModalController = useModal();
  const handleSubmit = (
    values: typeof initialValues,
    { setSubmitting }: FormikHelpers<typeof initialValues>,
  ) => {
    if (!updateProductsPermissions) {
      return toast.error("Insufficient permissions to update product");
    }

    updateProduct.mutate(
      {
        product_id: selectedProduct.product_id,
        payload: {
          category_id: values.categoryId,
          tags: values.tags,
          hidden_modifiers: values.hiddenModifiers,
          promoted: values.promoted,
          promotion_text: values.promotionText,
          modifiers_quantity_limit: values.modifiersQuantityLimit,
        },
      },
      {
        onSuccess: () => {
          toast.success("Product updated successfully");
          controller.closeModal();
          setSelectedProducts([]);
        },
        onSettled: () => {
          setSubmitting(false);
        },
      },
    );
  };

  return (
    <>
      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validateOnChange={true}
        enableReinitialize
      >
        {({ isSubmitting, values, handleSubmit, setFieldValue }) => (
          <>
            <Modal
              onOpen={controller.openModal}
              isOpen={controller.isOpen}
              onOpenChange={controller.onOpenChange}
              onClose={controller.closeModal}
              placement="bottom"
              isDismissable={false}
              isKeyboardDismissDisabled={false}
              size="5xl"
              isDisabled={isSubmitting}
              successButtonLoader={isSubmitting}
              title={`Edit "${selectedProduct?.name}"`}
              scrollBehavior="inside"
              bodyClass="px-0"
              baseClass={`max-w-full sm:m-0 overflow-y-auto  ${
                isMobileDevice ? "min-h-full" : "min-h-[90dvh]"
              } m-0 `}
              showOpenButton={false}
              showFooterDivider={true}
              handleSubmit={handleSubmit}
            >
              <div className="flex w-full flex-col items-center justify-center">
                <div className="flex w-[92%] flex-col items-center justify-center gap-5 sm:w-4/5">
                  <div className="flex w-full flex-col gap-4">
                    <h1 className="font-medium">Details</h1>
                    <Input
                      name="name"
                      id="name"
                      label={`Name`}
                      placeholder="Product name"
                      value={values?.name}
                      isDisabled
                    />
                    <div className="relative w-full bg-gray-100 border border-gray-300 rounded">
                      {/* TextArea with padding to make space for the button */}
                      <textarea
                        name="description"
                        id="description"
                        placeholder="Product description"
                        value={values?.description}
                        disabled
                        className="w-full h-32 p-4 pr-10 bg-gray-100 border-0 border-gray-300 rounded resize-none focus:outline-none"
                      ></textarea>

                      {/* Button inside the textarea */}
                      <AiButton
                        title="Generate"
                        onClick={() =>
                          aiGeneratorModalController.openModal("description")
                        }
                        className="ml-3 mb-3 p-2"
                      />
                    </div>
                    <div className="items-edit-modal-categories w-full">
                      <FilterableSelect
                        useSelectStyle
                        data={[
                          ...(data?.categories?.map((category) => {
                            return {
                              value: category.name,
                              label: category.name,
                              key: category.category_id,
                            };
                          }) ?? []),
                        ]}
                        selectStyleLabel={"Category"}
                        aria-label="Category Selector"
                        showStartContent={false}
                        triggerScaleOnOpen={false}
                        disallowEmptySelection={true}
                        placement="bottom"
                        selectionMode="single"
                        listboxItemIcon={""}
                        listBoxClass="!mx-0 pt-1"
                        defaultSelectedKeys={[
                          selectedProduct.category_id ?? "none",
                        ]}
                        containerPadding={0}
                        searchBarPlaceholder={"Search category"}
                        onSelectionChange={(keys: string[]) => {
                          if (keys[0] === "none") {
                            void setFieldValue("categoryId", null);
                          } else {
                            void setFieldValue("categoryId", keys[0]);
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div className="w-full">
                    <ItemImages product={selectedProduct} />
                  </div>
                  <Divider />

                  <div className="w-full">
                    <ItemLink productId={selectedProduct.product_id} />
                  </div>
                  <Divider />
                  <div className="w-full">
                    <ItemPromotion
                      promoted={values.promoted}
                      promotionText={values.promotionText}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                  <Divider />
                  <div className="w-full">
                    <ItemModifiers
                      modifiersList={selectedProduct.modifierLists}
                      hiddenModifiers={values.hiddenModifiers}
                      modifiersQuantityLimit={values.modifiersQuantityLimit}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                  <Divider />
                  <div className=" w-full">
                    <ItemTags
                      tags={values.tags}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                </div>
              </div>
              {aiGeneratorModalController.isOpen && (
                <AiModal
                  controller={aiGeneratorModalController}
                  onPromptChange={(generatedText: string) => {
                    setFieldValue("description", generatedText);
                  }}
                />
              )}
            </Modal>
          </>
        )}
      </Formik>
    </>
  );
};

export default EditProductModal;
