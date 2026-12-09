import { useMemo, useState } from 'react';
import axios from 'axios';
import { useQuery } from 'react-query';
import { api } from '../../../api/config';
import { useTheme } from '../../../context/ThemeContext';
import { defaultCriteria, displayedPrice, findProducts, getPriceError, isOnSale, isSortOrder, sortOptions } from './catalog';
import type { CatalogCriteria, Product } from './catalog';

interface Supplier {
  supplierId: number;
  name: string;
}

const pageSize = 24;

const fetchProducts = async (): Promise<Product[]> => {
  const { data } = await axios.get<Product[]>(`${api.baseURL}${api.endpoints.products}`);
  return data;
};

const fetchSuppliers = async (): Promise<Supplier[]> => {
  const { data } = await axios.get<Supplier[]>(`${api.baseURL}${api.endpoints.suppliers}`);
  return data;
};

export default function Products() {
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [criteria, setCriteria] = useState(defaultCriteria);
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const { data: products, isLoading, error } = useQuery('products', fetchProducts);
  const { data: suppliers, isError: supplierError } = useQuery('catalog-suppliers', fetchSuppliers);
  const { darkMode } = useTheme();

  const categories = useMemo(() => [...new Set(
    (products ?? []).flatMap(product => product.category ? [product.category] : [])
  )].sort((a, b) => a.localeCompare(b)), [products]);
  const supplierOptions = useMemo(() => {
    const names = new Map(suppliers?.map(supplier => [supplier.supplierId, supplier.name]));
    return [...new Set(products?.map(product => product.supplierId))].map(id => ({
      id,
      name: names.get(id) ?? `Supplier #${id}`
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [products, suppliers]);
  const results = useMemo(() => findProducts(products ?? [], criteria), [products, criteria]);
  const priceError = getPriceError(criteria);
  const updateCriteria = <K extends keyof CatalogCriteria,>(key: K, value: CatalogCriteria[K]) => {
    setCriteria(previous => ({ ...previous, [key]: value }));
    setVisibleCount(pageSize);
  };
  const controlClass = `w-full min-w-0 px-3 py-2 rounded-lg border focus:border-primary focus:ring-1 focus:ring-primary ${
    darkMode ? 'bg-gray-800 text-light border-gray-600' : 'bg-white text-gray-800 border-gray-400'
  }`;

  const handleQuantityChange = (productId: number, change: number) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 0) + change)
    }));
  };

  const handleAddToCart = (productId: number) => {
    const quantity = quantities[productId] || 0;
    if (quantity > 0) {
      // TODO: Implement cart functionality
      alert(`Added ${quantity} items to cart`);
      setQuantities(prev => ({
        ...prev,
        [productId]: 0
      }));
    }
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 px-4 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 px-4 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-red-500 text-center">Failed to fetch products</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 pb-16 px-4 transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto">
        <div className={`flex flex-col space-y-6 ${darkMode ? 'text-light' : 'text-gray-800'}`}>
          <h1 className={`text-3xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} transition-colors duration-300`}>Products</h1>
          
          <div className="relative">
            <input
              type="search"
              placeholder="Search products..."
              value={criteria.search}
              onChange={(e) => updateCriteria('search', e.target.value)}
              className={controlClass}
              aria-label="Search products"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <label className="block min-w-0">
              Category
              <select className={controlClass} value={criteria.category} onChange={e => updateCriteria('category', e.target.value)}>
                <option value="">All categories</option>
                {categories.map(category => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label className="block min-w-0">
              Supplier
              <select className={controlClass} value={criteria.supplier} onChange={e => updateCriteria('supplier', e.target.value)}>
                <option value="">All suppliers</option>
                {supplierOptions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label className="block min-w-0">
              Min price ($)
              <input type="number" min="0" step="0.01" className={controlClass} value={criteria.minPrice}
                aria-invalid={!!priceError} aria-describedby={priceError ? 'catalog-price-error' : undefined}
                onChange={e => updateCriteria('minPrice', e.target.value)} />
            </label>
            <label className="block min-w-0">
              Max price ($)
              <input type="number" min="0" step="0.01" className={controlClass} value={criteria.maxPrice}
                aria-invalid={!!priceError} aria-describedby={priceError ? 'catalog-price-error' : undefined}
                onChange={e => updateCriteria('maxPrice', e.target.value)} />
            </label>
            <label className="col-span-2 block min-w-0 lg:col-span-1">
              Sort by
              <select className={controlClass} value={criteria.sort} onChange={e => {
                if (isSortOrder(e.target.value)) updateCriteria('sort', e.target.value);
              }}>
                {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="col-span-2 flex gap-2 items-center w-fit py-2">
              <input type="checkbox" checked={criteria.saleOnly} onChange={e => updateCriteria('saleOnly', e.target.checked)} />
              Sale items only
            </label>
          </div>
          {supplierError && <p role="status">Supplier names are unavailable. You can still filter by supplier ID.</p>}
          {priceError ? <p role="alert" id="catalog-price-error">{priceError}</p> : (
            <p role="status">
              {results.length === 0 ? 'No products found.' : results.length > visibleCount
                ? `Showing ${visibleCount} of ${results.length} products`
                : `${results.length} ${results.length === 1 ? 'product' : 'products'}`}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.slice(0, visibleCount).map(product => (
              <div key={product.productId} className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg overflow-hidden shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-[0_0_25px_rgba(118,184,82,0.3)] flex flex-col`}>
                <div 
                  className={`relative h-56 ${darkMode ? 'bg-gradient-to-t from-gray-700 to-gray-800' : 'bg-gradient-to-t from-gray-100 to-white'} transition-colors duration-300 cursor-pointer`}
                  onClick={() => handleProductClick(product)}
                >
                  <img 
                    src={`/${product.imgName}`} 
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-contain p-2"
                  />
                  {isOnSale(product) && (
                    <div className="absolute top-8 left-0 bg-primary text-white px-3 py-1 -rotate-90 transform -translate-x-5 shadow-md">
                      {Math.round((product.discount ?? 0) * 100)}% OFF
                    </div>
                  )}
                </div>
                
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className={`text-xl font-semibold ${darkMode ? 'text-light' : 'text-gray-800'} mb-2 transition-colors duration-300`}>{product.name}</h3>
                  <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4 flex-grow transition-colors duration-300`}>{product.description}</p>
                  <div className="space-y-4 mt-auto">
                    <div className="flex justify-between items-center">
                      {isOnSale(product) ? (
                        <div>
                          <span className="text-gray-500 line-through text-sm mr-2">${product.price.toFixed(2)}</span>
                          <span className="text-primary text-xl font-bold">${displayedPrice(product).toFixed(2)}</span>
                        </div>
                      ) : (
                        <span className="text-primary text-xl font-bold">${product.price.toFixed(2)}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className={`flex items-center space-x-3 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg p-1 transition-colors duration-300`}>
                        <button 
                          onClick={() => handleQuantityChange(product.productId, -1)}
                          className={`w-8 h-8 flex items-center justify-center ${darkMode ? 'text-light' : 'text-gray-700'} hover:text-primary transition-colors duration-300`}
                          aria-label={`Decrease quantity of ${product.name}`}
                          id={`decrease-qty-${product.productId}`}
                        >
                          <span aria-hidden="true">-</span>
                        </button>
                        <span 
                          className={`${darkMode ? 'text-light' : 'text-gray-800'} min-w-[2rem] text-center transition-colors duration-300`}
                          aria-label={`Quantity of ${product.name}`}
                          id={`qty-${product.productId}`}
                        >
                          {quantities[product.productId] || 0}
                        </span>
                        <button 
                          onClick={() => handleQuantityChange(product.productId, 1)}
                          className={`w-8 h-8 flex items-center justify-center ${darkMode ? 'text-light' : 'text-gray-700'} hover:text-primary transition-colors duration-300`}
                          aria-label={`Increase quantity of ${product.name}`}
                          id={`increase-qty-${product.productId}`}
                        >
                          <span aria-hidden="true">+</span>
                        </button>
                      </div>
                      <button 
                        onClick={() => handleAddToCart(product.productId)}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                          quantities[product.productId] 
                            ? 'bg-primary hover:bg-accent text-white' 
                            : `${darkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'} cursor-not-allowed`
                        }`}
                        disabled={!quantities[product.productId]}
                        aria-label={`Add ${quantities[product.productId] || 0} ${product.name} to cart`}
                        id={`add-to-cart-${product.productId}`}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {results.length > visibleCount && (
            <button type="button" onClick={() => setVisibleCount(count => count + pageSize)}
              className="self-center px-4 py-2 rounded-lg bg-primary text-gray-900 hover:bg-accent">
              Show more products
            </button>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowModal(false)}>
          <div 
            className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl transition-colors duration-300`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button 
                onClick={() => setShowModal(false)}
                className={`${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black'} transition-colors duration-300`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className={`${darkMode ? 'bg-gradient-to-t from-gray-700 to-gray-800' : 'bg-gradient-to-t from-gray-100 to-white'} rounded-lg mb-6 p-4`}>
              <img 
                src={`/${selectedProduct.imgName}`} 
                alt={selectedProduct.name}
                className="w-full h-auto object-contain max-h-[400px]"
              />
            </div>
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} mb-4 transition-colors duration-300`}>
              {selectedProduct.name}
            </h2>
            <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} text-lg transition-colors duration-300`}>
              {selectedProduct.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}