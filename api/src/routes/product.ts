/**
 * @swagger
 * tags:
 *   name: Products
 *   description: API endpoints for managing products
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Returns all products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of all products
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *
 * /api/products/discover:
 *   get:
 *     summary: Search, filter and paginate products
 *     tags: [Products]
 *     description: Prices are the displayed prices after discounts. Filters are combined.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: supplierId
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *           minimum: 0
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *           minimum: 0
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 8
 *     responses:
 *       200:
 *         description: Paginated products with total, page and pageSize
 *       400:
 *         description: Invalid filter or pagination parameter
 * 
 * /api/products/{id}:
 *   get:
 *     summary: Get a product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *   put:
 *     summary: Update a product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       200:
 *         description: Product updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *   delete:
 *     summary: Delete a product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Product ID
 *     responses:
 *       204:
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 */

import express from 'express';
import { Product } from '../models/product';
import { products as seedProducts } from '../seedData';

const router = express.Router();

let products: Product[] = [...seedProducts];

// Create a new product
router.post('/', (req, res) => {
  const newProduct: Product = req.body;
  products.push(newProduct);
  res.status(201).json(newProduct);
});

// Get all products
router.get('/', (req, res) => {
  res.json(products);
});

router.get('/discover', (req, res) => {
  const { search, supplierId, minPrice, maxPrice, page, pageSize } = req.query;
  const values = [search, supplierId, minPrice, maxPrice, page, pageSize];
  if (values.some(value => value !== undefined && typeof value !== 'string')) {
    res.status(400).json({ error: 'Query parameters must be single values' });
    return;
  }

  const parseNumber = (value: unknown, fallback: number | undefined) =>
    value === undefined ? fallback : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  const supplier = parseNumber(supplierId, undefined);
  const minimum = parseNumber(minPrice, undefined);
  const maximum = parseNumber(maxPrice, undefined);
  const currentPage = parseNumber(page, 1)!;
  const limit = parseNumber(pageSize, 8)!;

  if ((supplier !== undefined && (!Number.isSafeInteger(supplier) || supplier < 1)) ||
      (minimum !== undefined && (!Number.isFinite(minimum) || minimum < 0)) ||
      (maximum !== undefined && (!Number.isFinite(maximum) || maximum < 0)) ||
      !Number.isSafeInteger(currentPage) || currentPage < 1 ||
      !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    res.status(400).json({ error: 'Invalid filter or pagination parameter' });
    return;
  }

  const term = typeof search === 'string' ? search.trim().toLowerCase() : '';
  const matches = products.filter(product => {
    const price = Math.round(product.price * (1 - (product.discount || 0)) * 100) / 100;
    return (!term || product.name.toLowerCase().includes(term) || product.description.toLowerCase().includes(term)) &&
      (supplier === undefined || product.supplierId === supplier) &&
      (minimum === undefined || price >= minimum) &&
      (maximum === undefined || price <= maximum);
  });
  const start = (currentPage - 1) * limit;
  res.json({ products: matches.slice(start, start + limit), total: matches.length, page: currentPage, pageSize: limit });
});

// Get a product by ID
router.get('/:id', (req, res) => {
  const product = products.find(p => p.productId === parseInt(req.params.id));
  if (product) {
    res.json(product);
  } else {
    res.status(404).send('Product not found');
  }
});

// Update a product by ID
router.put('/:id', (req, res) => {
  const index = products.findIndex(p => p.productId === parseInt(req.params.id));
  if (index !== -1) {
    products[index] = req.body;
    res.json(products[index]);
  } else {
    res.status(404).send('Product not found');
  }
});

// Delete a product by ID
router.delete('/:id', (req, res) => {
  const index = products.findIndex(p => p.productId === parseInt(req.params.id));
  if (index !== -1) {
    products.splice(index, 1);
    res.status(204).send();
  } else {
    res.status(404).send('Product not found');
  }
});

export default router;
