export interface Product {
  productId: number;
  name: string;
  description: string;
  category?: string;
  price: number;
  imgName: string;
  sku: string;
  unit: string;
  supplierId: number;
  discount?: number;
}

export const sortOptions = {
  catalog: 'Catalog order',
  'name-asc': 'Name: A to Z',
  'name-desc': 'Name: Z to A',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

type SortOrder = keyof typeof sortOptions;

export const defaultCriteria = {
  search: '',
  category: '',
  supplier: '',
  minPrice: '',
  maxPrice: '',
  saleOnly: false,
  sort: 'catalog' as SortOrder,
};

export type CatalogCriteria = typeof defaultCriteria;

export function isSortOrder(value: string): value is SortOrder {
  return Object.prototype.hasOwnProperty.call(sortOptions, value);
}

export const isOnSale = (product: Product) => (product.discount ?? 0) > 0;

export function displayedPrice(product: Product) {
  const price = isOnSale(product) ? product.price * (1 - (product.discount ?? 0)) : product.price;
  return Number(price.toFixed(2));
}

export function getPriceError({ minPrice, maxPrice }: CatalogCriteria) {
  const invalid = (bound: string) => !Number.isFinite(Number(bound)) || Number(bound) < 0;
  if (invalid(minPrice) || invalid(maxPrice)) return 'Enter non-negative prices.';
  if (maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
    return 'Minimum price must not exceed maximum price.';
  }
  return '';
}

const byName = new Intl.Collator(undefined, { sensitivity: 'base' });

export function findProducts(products: Product[], criteria: CatalogCriteria) {
  if (getPriceError(criteria)) return [];
  const { category, supplier, saleOnly, minPrice, maxPrice, sort } = criteria;
  const search = criteria.search.toLowerCase().trim();
  const min = minPrice === '' ? -Infinity : Number(minPrice);
  const max = maxPrice === '' ? Infinity : Number(maxPrice);
  const results = products.filter(product => {
    if (category && product.category !== category) return false;
    if (supplier && String(product.supplierId) !== supplier) return false;
    if (saleOnly && !isOnSale(product)) return false;
    if (search && !product.name.toLowerCase().includes(search) &&
      !product.description.toLowerCase().includes(search)) return false;
    if (minPrice !== '' || maxPrice !== '') {
      const price = displayedPrice(product);
      if (price < min || price > max) return false;
    }
    return true;
  });

  switch (sort) {
    case 'name-asc': return results.sort((a, b) => byName.compare(a.name, b.name));
    case 'name-desc': return results.sort((a, b) => byName.compare(b.name, a.name));
    case 'price-asc': return results.sort((a, b) => displayedPrice(a) - displayedPrice(b));
    case 'price-desc': return results.sort((a, b) => displayedPrice(b) - displayedPrice(a));
    default: return results;
  }
}
