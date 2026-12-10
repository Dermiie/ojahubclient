// Everything for talking to the products API lives in this file.
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api, type ApiSuccess } from "@/api/api";
import { koboToNaira } from "@/lib/money";
import type { Product, Unit } from "./types";

// true = use fake products for testing, false = ask the real server
// turn it off when the product routes are live
const USE_MOCK = false;

// ---------- Types (from the Product API doc) ----------

// one price tier as the server sends it, the money is in kobo
export interface ApiPrice {
  priceProfileId: string;
  minQuantity: number;
  maxQuantity: number | null;
  discountPercentage: number;
  priceKobo: number;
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
  prices: ApiPrice[];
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

// the server's tiers have no names yet, so we name them in order for now
// (this changes when we have the price-profiles route)
const TIER_LABELS = ["Retail", "Semi-wholesale", "Bulk importer"];

// turns a product from the server into the shape our screens use
export function toProduct(item: ApiProduct): Product {
  // our screens know three units, anything else counts as bundle
  const unit: Unit =
    item.unit === "yard" || item.unit === "piece" ? item.unit : "bundle";

  // lowest quantity first, and the money from kobo to naira
  const priceTiers = [...item.prices]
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

// ---------- Fake products for testing (same shape as the doc) ----------

// small helper so each fake product is short to write
const fake = (
  id: string,
  name: string,
  unit: string,
  retailKobo: number,
): ApiProduct => ({
  _id: id,
  businessId: "674e9f10c2a1b2c3d4e5f601",
  name,
  category: "Fabrics",
  unit,
  prices: [
    {
      priceProfileId: "profile-retail",
      minQuantity: 1,
      maxQuantity: 11,
      discountPercentage: 0,
      priceKobo: retailKobo,
    },
    {
      priceProfileId: "profile-semi",
      minQuantity: 12,
      maxQuantity: 19,
      discountPercentage: 8,
      priceKobo: Math.round(retailKobo * 0.92),
    },
    {
      priceProfileId: "profile-bulk",
      minQuantity: 20,
      maxQuantity: null,
      discountPercentage: 20,
      priceKobo: Math.round(retailKobo * 0.8),
    },
  ],
  image: null,
  isActive: true,
  createdAt: "2026-12-08T10:15:00.000Z",
  updatedAt: "2026-12-08T10:15:00.000Z",
});

// the 4 pretend products (prices are in kobo)
const MOCK_PRODUCTS: ApiProduct[] = [
  fake("super-wax-ankara", "Super Wax Ankara", "bundle", 1000000),
  fake("hollandis-wax-print", "Hollandis Wax Print", "bundle", 1250000),
  fake("swiss-voile-lace", "Swiss Voile Lace", "yard", 650000),
  fake("george-wrapper", "George Wrapper", "piece", 4500000),
];

// ---------- Request functions ----------

// the list of products, with search, category and pages if asked
export async function getProducts(
  params: ProductsParams = {},
): Promise<{ products: Product[]; pagination: Pagination }> {
  // testing mode: filter the fake products by the search word
  if (USE_MOCK) {
    const search = params.search?.trim().toLowerCase() ?? "";
    const found = MOCK_PRODUCTS.filter((item) =>
      item.name.toLowerCase().includes(search),
    );
    return {
      products: found.map(toProduct),
      pagination: {
        totalProducts: found.length,
        currentPage: 1,
        totalPages: 1,
        pageSize: found.length,
      },
    };
  }

  // real mode: ask the server
  const { data } = await api.get<ProductsResponse>("/api/products", { params });
  return {
    products: data.body.products.map(toProduct),
    pagination: data.body.pagination,
  };
}

// one product by its id
export async function getProduct(productId: string): Promise<Product> {
  // testing mode: find it in the fake products
  if (USE_MOCK) {
    const found = MOCK_PRODUCTS.find((item) => item._id === productId);
    if (!found) throw new Error("Product not found");
    return toProduct(found);
  }

  // real mode: ask the server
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
  useQuery(productsQueryOptions(params));

// for the product details and edit pages, it waits until there is an id
export const useProduct = (productId?: string) =>
  useQuery({
    queryKey: productKeys.detail(productId ?? ""),
    queryFn: () => getProduct(productId as string),
    enabled: Boolean(productId),
  });

// ---------- Creating a product ----------

// one price tier we send when creating (money in kobo)
export interface NewPrice {
  priceProfileId: string;
  minQuantity: number;
  // the last tier has no top, so it is null
  maxQuantity: number | null;
  priceKobo: number;
}

// what we send to the server to create a product
export interface NewProductInput {
  name: string;
  unit: string;
  category: string;
  prices: NewPrice[];
}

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
