import {
  QueryFilters,
  QueryKey,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Product } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

const updateBulkProducts = async <T>(payload: T) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: Product[] } = await serverApi.put(
    `/stores/${String(storeId)}/products/bulk`,
    {
      ...payload,
    },
  );
  return data;
};
const useUpdateBulkProducts = <T>() => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation<Product[], unknown, T>({
    mutationFn: updateBulkProducts,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};
const updateProduct = async <T>({
  product_id,
  payload,
}: {
  product_id: string;
  payload: T;
}) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { product: Product } } = await serverApi.put(
    `/stores/${storeId as string}/products/${product_id}`,
    {
      ...payload,
    },
  );
  return data?.product;
};
const useUpdateProduct = <
  T extends { product_id: string; payload: unknown },
>() => {
  const queryClient = useQueryClient();
  const queryKey: QueryFilters = { queryKey: ["products"], type: "active" };
  const toast = useToast();
  return useMutation<Product, unknown, T, unknown>({
    mutationFn: updateProduct,
    onMutate: async (variables) => {
      await queryClient.cancelQueries(queryKey);

      const prevKeyData = queryClient.getQueriesData(queryKey) as [
        QueryKey,
        { products: Product[]; total_products: number },
      ][];

      const prevData = prevKeyData?.[0]?.[1];
      const newPayload = variables?.payload as Partial<Product>;
      if (prevData && newPayload) {
        const newData = (prevData.products ?? []).map((product) => {
          if (product.product_id === variables.product_id) {
            return {
              ...product,
              ...(typeof newPayload?.visible === "boolean" && {
                visible: newPayload?.visible,
              }),
              ...(typeof newPayload?.upsell === "boolean" && {
                upsell: newPayload?.upsell,
              }),
            };
          }
          return product;
        });

        queryClient.setQueriesData(queryKey, {
          products: newData,
          total_products: prevData.total_products,
        });

        return { prevData, newData };
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["products_tags"],
      });
    },
    onError: (error: unknown, _, context) => {
      queryClient.setQueriesData(
        queryKey,
        (
          context as {
            prevData: { products: Product[]; total_products: number };
          }
        )?.prevData,
      );

      toast.error(getErrorMessage(error));
    },
  });
};

const updateProductsOrder = async <T>(payload: T) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { products: Product[] } } = await serverApi.put(
    `/stores/${storeId as string}/products/ui-order`,
    payload,
  );
  return data?.products;
};
const useUpdateProductsOrder = <T>() => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation<Product[], unknown, T>({
    mutationFn: updateProductsOrder,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export { useUpdateBulkProducts, useUpdateProduct, useUpdateProductsOrder };
