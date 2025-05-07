import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import { Product, Store } from "../../types";
import { Category } from "../../types/Category";
import { getFromLocalStorage } from "../../utils";
interface GroupedData {
  [categoryName: string]: Product[];
}
const getOrderCategories = async (offsetValue = 0) => {
  const store = getFromLocalStorage<Store>(sessionConfig.store);
  const params = {
    limit: 10,
    offset: offsetValue,
  };

  const { data } = await serverApi.get(
    `/stores/${store?.store_id as string}/categories`,
    {
      params,
    },
  );

  if (data?.categories?.length) {
    return data.categories as Category[];
  } else {
    return [];
  }
};
function groupByCategory(products: Product[]): GroupedData {
  const groupedData: GroupedData = {};
  products.forEach((product) => {
    const categoryName = product.category_name;
    if (!groupedData[categoryName]) {
      groupedData[categoryName] = [];
    }
    groupedData[categoryName].push(product);
  });
  return groupedData;
}
export { getOrderCategories, groupByCategory };
