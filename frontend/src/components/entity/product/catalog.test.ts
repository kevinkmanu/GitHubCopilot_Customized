import { describe, expect, it } from 'vitest';
import { defaultCriteria, findProducts, getPriceError } from './catalog';
import type { CatalogCriteria, Product } from './catalog';

const product = {
  description: '',
  imgName: 'cat.png',
  sku: 'CAT',
  unit: 'piece',
  supplierId: 1,
};

const products: Product[] = [
  { ...product, productId: 1, name: 'Zebra Feeder', category: 'Feeding', price: 19.99, discount: 0.25 },
  { ...product, productId: 2, name: 'Alpha Fountain', category: 'Feeding', price: 17, discount: 0 },
  { ...product, productId: 3, name: 'Beta Toy', description: 'Puzzle feeder', category: 'Play', price: 12, supplierId: 2 },
  { ...product, productId: 4, name: 'Delta Bowl', price: 14.99, supplierId: 2 },
];

const ids = (overrides: Partial<CatalogCriteria> = {}) =>
  findProducts(products, { ...defaultCriteria, ...overrides }).map(item => item.productId);

describe('catalog discovery', () => {
  it('matches name and description case-insensitively and returns no unrelated products', () => {
    expect(ids({ search: '  FEEDER ' })).toEqual([1, 3]);
    expect(ids({ search: 'missing' })).toEqual([]);
  });

  it('filters independently by category, supplier, sale and inclusive displayed price', () => {
    expect(ids({ category: 'Feeding' })).toEqual([1, 2]);
    expect(ids({ supplier: '2' })).toEqual([3, 4]);
    expect(ids({ saleOnly: true })).toEqual([1]);
    expect(ids({ minPrice: '14.99', maxPrice: '14.99' })).toEqual([1, 4]);
    expect(ids({ maxPrice: '0' })).toEqual([]);
  });

  it('intersects filters and recalculates results when one is removed', () => {
    const criteria = { search: 'feeder', category: 'Feeding', supplier: '1', maxPrice: '15', saleOnly: true };
    expect(ids(criteria)).toEqual([1]);
    expect(ids({ ...criteria, supplier: '2' })).toEqual([]);
    expect(ids({ ...criteria, supplier: '' })).toEqual([1]);
  });

  it('sorts in both directions without mutating catalog order, including filtered results and price ties', () => {
    expect(ids({ sort: 'name-asc' })).toEqual([2, 3, 4, 1]);
    expect(ids({ sort: 'name-desc' })).toEqual([1, 4, 3, 2]);
    expect(ids({ sort: 'price-asc' })).toEqual([3, 1, 4, 2]);
    expect(ids({ sort: 'price-desc', category: 'Feeding' })).toEqual([2, 1]);
    expect(ids()).toEqual([1, 2, 3, 4]);
  });

  it('distinguishes invalid price ranges from valid ranges that have no matches', () => {
    expect(getPriceError({ ...defaultCriteria, minPrice: '20', maxPrice: '10' })).toMatch(/minimum price/i);
    expect(getPriceError({ ...defaultCriteria, maxPrice: '-1' })).toMatch(/non-negative/i);
    expect(getPriceError({ ...defaultCriteria, minPrice: '999' })).toBe('');
  });
});
