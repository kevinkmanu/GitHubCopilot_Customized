// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import { QueryClient, QueryClientProvider } from 'react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { ThemeContext } from '../../../context/themeContextUtils';
import Products from './Products';
import type { Product } from './catalog';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('wires search, filter removal, sorting, and an empty result to the rendered catalog', async () => {
  const common = { description: 'Smart feeding', category: 'Feeding', price: 10, imgName: 'feeder.png', sku: 'SKU', unit: 'piece', supplierId: 1 };
  const products: Product[] = [
    { ...common, productId: 1, name: 'Bowl', discount: 0.5 },
    { ...common, productId: 2, name: 'Feeder' },
    { ...common, productId: 3, name: 'Fountain', supplierId: 2 },
  ];
  vi.spyOn(axios, 'get').mockImplementation(async (url: string) => ({
    data: url.endsWith('/suppliers')
      ? [{ supplierId: 1, name: 'PurrTech' }, { supplierId: 2, name: 'CatNip' }]
      : products,
  }));
  const client = new QueryClient({ defaultOptions: { queries: { cacheTime: 0, retry: false } } });
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={client}>
      <ThemeContext.Provider value={{ darkMode: false, toggleTheme: vi.fn() }}>
        <Products />
      </ThemeContext.Provider>
    </QueryClientProvider>
  );

  await screen.findByRole('option', { name: 'PurrTech' });
  const supplier = screen.getByRole('combobox', { name: 'Supplier' });
  const sale = screen.getByRole('checkbox', { name: 'Sale items only' });
  const search = screen.getByRole('searchbox', { name: 'Search products' });
  const names = () => screen.queryAllByRole('heading', { level: 3 }).map(card => card.textContent);

  await user.selectOptions(supplier, 'PurrTech');
  await user.click(sale);
  expect(names()).toEqual(['Bowl']);
  await user.click(sale);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'Price: high to low');
  expect(names()).toEqual(['Feeder', 'Bowl']);
  await user.type(search, 'missing');
  expect(screen.getByRole('status').textContent).toBe('No products found.');
  expect(names()).toEqual([]);
  await user.clear(search);
  await user.selectOptions(supplier, 'All suppliers');
  expect(names()).toEqual(['Feeder', 'Fountain', 'Bowl']);
});
