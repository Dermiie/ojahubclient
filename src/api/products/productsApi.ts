// Everything for talking to the products API lives in this file.
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api, type ApiSuccess } from "@/api/api";
import { koboToNaira } from "@/lib/money";
import type { Product, Unit } from "@/features/products/types";
import { usePriceProfiles } from "./priceProfilesApi";
import type { PriceProfile } from "./priceProfilesApi";

// ---------- Types (from the Product API doc) ----------

// one price tier we send when creating (money in kobo)
export interface NewPrice {
  priceProfileId: string;
  minQuantity: number;
  // the last tier has no top, so it is null
  maxQuantity: number | null;
  priceKobo: number;
}

// the stock a new product starts with at one location
export interface NewOpeningStock {
  locationId: string;
  quantity: number;
}

// what we send to the server to create a product
export interface NewProductInput {
  name: string;
  unit: string;
  category: string;
  prices: NewPrice[];
  // optional: one entry per location, a location can only appear once
  openingStock?: NewOpeningStock[];
}

// one price tier as the server sends it, the money is in kobo
export interface ApiPrice {
  priceProfileId: string;
  minQuantity: number;
  maxQuantity: number | null;
  discountPercentage: number;
  priceKobo: number;
}

// the OLD price format: products saved in onboarding (or by the older backend) only have this
export interface ApiLegacyPriceTier {
  tierName: string;
  minimumQuantity: number;
  unitPrice: number; // kobo
}

// one product as the server sends it
export interface ApiProduct {
  _id: string;
  businessId: string;
  name: string;
  description?: string;
  category: string;
  sku?: string;
  unit: string;
  prices?: ApiPrice[];
  priceTiers?: ApiLegacyPriceTier[];
  image: { url: string; publicId: string } | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  totalProducts: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

// what we can ask the list for, all optional
export interface ProductsParams {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}

// the full answer for the list and for one product
type ProductsResponse = ApiSuccess<{
  products: ApiProduct[];
  pagination: Pagination;
}>;
type ProductResponse = ApiSuccess<{ product: ApiProduct }>;

// ---------- The translator ----------

// names for the tiers in order, only used until the real profile names load
const TIER_LABELS = ["Retail", "Semi-wholesale", "Bulk importer"];

// the prices of a product, whichever format it was saved in
function readPrices(item: ApiProduct): ApiPrice[] {
  // new products: the prices list
  if (item.prices && item.prices.length > 0) return item.prices;

  // older products only have the old format: turn it into the new one
  return (item.priceTiers ?? []).map((tier) => ({
    priceProfileId: "", // the old format has no profile, the label stays "Retail"
    minQuantity: tier.minimumQuantity,
    maxQuantity: null,
    discountPercentage: 0,
    priceKobo: tier.unitPrice,
  }));
}

// turns a product from the server into the shape our screens use
export function toProduct(item: ApiProduct): Product {
  const prices = readPrices(item);
  // our screens know three units, anything else counts as bundle
  const unit: Unit =
    item.unit === "yard" || item.unit === "piece" ? item.unit : "bundle";

  // lowest quantity first, and the money from kobo to naira
  const priceTiers = [...prices]
    .sort((a, b) => a.minQuantity - b.minQuantity)
    .map((price, index) => ({
      label: TIER_LABELS[index] ?? `Tier ${index + 1}`,
      price: koboToNaira(price.priceKobo),
      minimum: price.minQuantity,
    }));

  return {
    id: item._id,
    name: item.name,
    unit,
    image: item.image?.url,
    category: item.category,
    priceTiers,
    // the first tier is the retail price
    retailPrice: priceTiers[0]?.price ?? 0,
    // stock is not on the product, it comes from the stocks route later
    stock: {},
    lowStockLevel: 0,
    // the tiers as the server has them, the Edit page needs them
    serverPrices: item.prices,
  };
}

// names each price by the customer type it really belongs to
export function withProfileNames(
  product: Product,
  profiles?: PriceProfile[],
): Product {
  // wait until the profiles are loaded
  if (!profiles || !product.serverPrices) return product;

  // the prices in the same order as the tiers (lowest quantity first)
  const sorted = [...product.serverPrices].sort(
    (a, b) => a.minQuantity - b.minQuantity,
  );
  const priceTiers = product.priceTiers?.map((tier, index) => {
    const profile = profiles.find(
      (item) => item._id === sorted[index]?.priceProfileId,
    );
    return profile ? { ...tier, label: profile.name } : tier;
  });

  return { ...product, priceTiers };
}

// ---------- Request functions ----------

// the list of products, with search, category and pages if asked
export async function getProducts(
  params: ProductsParams = {},
): Promise<{ products: Product[]; pagination: Pagination }> {
  const { data } = await api.get<ProductsResponse>("/api/products", { params });
  return {
    products: data.body.products.map(toProduct),
    pagination: data.body.pagination,
  };
}

// one product by its id
export async function getProduct(productId: string): Promise<Product> {
  const { data } = await api.get<ProductResponse>(`/api/products/${productId}`);
  return toProduct(data.body.product);
}

// ---------- Query keys and hooks ----------

// names the saved answers, so the app can remember and refresh them
export const productKeys = {
  all: ["products"] as const,
  list: (params: ProductsParams) => ["products", "list", params] as const,
  detail: (productId: string) => ["products", "detail", productId] as const,
};

export const productsQueryOptions = (params: ProductsParams = {}) =>
  queryOptions({
    queryKey: productKeys.list(params),
    queryFn: () => getProducts(params),
  });

// for the Products list page
export const useProducts = (params: ProductsParams = {}) =>
  useQuery({
    ...productsQueryOptions(params),
    // keep the old page on screen while the next one loads
    placeholderData: keepPreviousData,
  });

// for the product details and edit pages, it waits until there is an id
export const useProduct = (productId?: string) => {
  // the profiles give each price its real name
  const { data: profiles } = usePriceProfiles();
  return useQuery({
    queryKey: productKeys.detail(productId ?? ""),
    queryFn: () => getProduct(productId as string),
    enabled: Boolean(productId),
    // name each price by its real customer type
    select: (product) => withProfileNames(product, profiles),
  });
};

// ---------- Creating a product ----------
// send the new product to the server
export async function createProduct(input: NewProductInput): Promise<Product> {
  const { data } = await api.post<ProductResponse>("/api/products", input);
  return toProduct(data.body.product);
}

// for the Add product page, it refreshes the products list when it is done
export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
};

// ---------- Product photo ----------

// send the photo of a product that is already created
export async function uploadProductImage(
  productId: string,
  file: File,
): Promise<void> {
  // the photo goes as a form, in a field called image
  await api.postForm(`/api/products/${productId}/image`, { image: file });
}

// for the Add and Edit pages, it refreshes the products list when it is done
export const useUploadProductImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, file }: { productId: string; file: File }) =>
      uploadProductImage(productId, file),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
};

// ---------- Editing a product ----------

// only the fields that changed are sent, and prices replace all the tiers
export interface ProductChanges {
  name?: string;
  unit?: string;
  category?: string;
  prices?: NewPrice[];
}

// send the changes of one product to the server
export async function updateProduct(
  productId: string,
  changes: ProductChanges,
): Promise<Product> {
  const { data } = await api.put<ProductResponse>(
    `/api/products/${productId}`,
    changes,
  );
  return toProduct(data.body.product);
}

// for the Edit page, it refreshes the products when it is done
export const useUpdateProduct = (productId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: ProductChanges) => updateProduct(productId, changes),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
};

// ---------- Deleting a product ----------

// delete one product on the server
export async function deleteProduct(productId: string): Promise<void> {
  await api.delete(`/api/products/${productId}`);
}

// for the Products list, it refreshes the list when it is done
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
};
