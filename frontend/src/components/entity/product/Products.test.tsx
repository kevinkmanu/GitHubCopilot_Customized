import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from 'react-query';
import axios from 'axios';
import Products from './Products';

vi.mock('../../../context/ThemeContext', () => ({ useTheme: () => ({ darkMode: false }) }));
vi.mock('axios', () => ({ default: { get: vi.fn() } }));

const products = Array.from({ length: 10 }, (_, index) => ({
  productId: index + 1,
  name: `Product ${index + 1}`,
  description: 'Cat product',
  price: index + 1,
  supplierId: index < 5 ? 1 : 2,
  sku: `SKU-${index}`,
  unit: 'piece',
  imgName: 'product.png'
}));

function renderProducts() {
  vi.mocked(axios.get).mockImplementation(async (url, config) => {
    if (url.endsWith('/suppliers')) {
      return { data: [{ supplierId: 1, name: 'First supplier' }, { supplierId: 2, name: 'Second supplier' }] };
    }
    const params = config?.params;
    const filtered = products.filter(product =>
      product.name.toLowerCase().includes((params.search || '').toLowerCase()) &&
      (!params.supplierId || product.supplierId === Number(params.supplierId)) &&
      (!params.minPrice || product.price >= Number(params.minPrice)) &&
      (!params.maxPrice || product.price <= Number(params.maxPrice))
    );
    const start = (params.page - 1) * params.pageSize;
    return { data: { products: filtered.slice(start, start + params.pageSize), total: filtered.length, page: params.page, pageSize: params.pageSize } };
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, cacheTime: 0 } } });
  render(<QueryClientProvider client={client}><Products /></QueryClientProvider>);
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('product discovery', () => {
  it('combines search and filters, shows an empty state and clears them', async () => {
    const user = userEvent.setup();
    renderProducts();
    await screen.findByText('Product 1');
    await user.selectOptions(await screen.findByLabelText('Supplier'), '1');
    await user.type(screen.getByLabelText('Search products'), 'Product 2');
    await user.type(screen.getByLabelText('Maximum price'), '1');
    await screen.findByText('No products match your filters.');
    await user.clear(screen.getByLabelText('Maximum price'));
    await screen.findByText('Product 2');
    expect(screen.queryByText('Product 1')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await screen.findByText('Product 1');
    expect(screen.getByLabelText<HTMLInputElement>('Search products').value).toBe('');
    expect(screen.getByLabelText<HTMLSelectElement>('Supplier').value).toBe('');
  });

  it('navigates pages and resets to the first page when a filter changes', async () => {
    const user = userEvent.setup();
    renderProducts();
    await screen.findByText('Page 1 of 2');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('Product 9');
    await user.type(screen.getByLabelText('Search products'), 'Product 1');
    await waitFor(() => expect(screen.queryByText('Product 9')).toBeNull());
    await screen.findByText('Product 1');
  });
});
