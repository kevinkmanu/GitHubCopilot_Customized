import { describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import productRouter from './product';
import { products } from '../seedData';

const app = express();
app.use('/products', productRouter);

describe('product discovery', () => {
  it('preserves the existing product list response', async () => {
    const response = await request(app).get('/products');
    expect(response.body).toEqual(products);
  });

  it('combines case-insensitive search, supplier and displayed price filters', async () => {
    const response = await request(app).get('/products/discover').query({
      search: 'SMART', supplierId: 3, minPrice: 50, maxPrice: 100
    });
    expect(response.status).toBe(200);
    expect(response.body.products.map((product: { name: string }) => product.name)).toEqual([
      'SmartFeeder One', 'Smart Fountain Flow+'
    ]);
    expect(response.body.total).toBe(2);
  });

  it('paginates matches and returns an empty page beyond the results', async () => {
    const first = await request(app).get('/products/discover').query({ page: 1, pageSize: 5 });
    const second = await request(app).get('/products/discover').query({ page: 2, pageSize: 5 });
    const empty = await request(app).get('/products/discover').query({ search: 'no-such-product' });
    expect(first.body.total).toBe(products.length);
    expect(first.body.products).toEqual(products.slice(0, 5));
    expect(second.body.products).toEqual(products.slice(5, 10));
    expect(empty.body).toMatchObject({ products: [], total: 0 });
  });

  it.each([{ page: 0 }, { pageSize: 101 }, { minPrice: -1 }, { maxPrice: 'abc' }, { supplierId: 1.5 }])(
    'rejects invalid parameters: %o', async query => {
      const response = await request(app).get('/products/discover').query(query);
      expect(response.status).toBe(400);
      expect(response.body.error).toBeTruthy();
    }
  );
});
