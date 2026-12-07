import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, SharedIcon, StatusBanner } from '@org/shared-ui';
import { ALL_CATEGORIES } from './catalog.constants';
import { useCatalogQuery } from './catalog.queries';
import './catalog.css';

type CatalogProduct = NonNullable<
  ReturnType<typeof useCatalogQuery>['data']
>['products'][number];
type SortOrder = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export function CatalogScreen() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(
    null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  const query = useCatalogQuery();
  const allProducts = useMemo(() => query.data?.products ?? [], [query.data]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(allProducts.map((product) => product.category)),
      ).sort(),
    [allProducts],
  );

  const products = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = allProducts.filter(
      (product) =>
        (category === ALL_CATEGORIES || product.category === category) &&
        (!term ||
          `${product.title} ${product.description} ${product.category}`
            .toLowerCase()
            .includes(term)),
    );

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating-desc') {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    return filtered;
  }, [allProducts, category, search, sortBy]);

  const avgPrice = useMemo(() => {
    if (!allProducts.length) return 0;
    return (
      allProducts.reduce((sum, item) => sum + item.price, 0) /
      allProducts.length
    );
  }, [allProducts]);

  const lowStockCount = useMemo(
    () => allProducts.filter((item) => item.stock < 20).length,
    [allProducts],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedProduct) {
      if (!dialog.open) {
        dialog.showModal?.();
      }
    } else if (dialog.open) {
      dialog.close?.();
    }
  }, [selectedProduct]);

  return (
    <div className="catalog-screen">
      <header className="catalog-header">
        <div>
          <p className="catalog-eyebrow">Organisation Catalog</p>
          <h1>Product catalog</h1>
          <p>
            Explore organisation products, pricing, customer ratings, and live
            stock levels.
          </p>
        </div>
        <Button
          variant="primary"
          icon="refresh"
          loading={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {query.isFetching ? 'Refreshing…' : 'Refresh catalog'}
        </Button>
      </header>

      <section className="catalog-stats" aria-label="Catalog summary">
        <article className="catalog-stat">
          <span>Total products</span>
          <strong>{query.isPending ? '—' : allProducts.length}</strong>
        </article>
        <article className="catalog-stat">
          <span>Categories</span>
          <strong>{query.isPending ? '—' : categories.length}</strong>
        </article>
        <article className="catalog-stat">
          <span>Average price</span>
          <strong>{query.isPending ? '—' : `$${avgPrice.toFixed(2)}`}</strong>
        </article>
        <article className="catalog-stat">
          <span>Low stock alerts</span>
          <strong>{query.isPending ? '—' : lowStockCount}</strong>
        </article>
      </section>

      <div className="catalog-toolbar">
        <div className="catalog-filters">
          <label className="catalog-field catalog-field--search">
            <span>Search products</span>
            <div className="catalog-search-box">
              <span className="catalog-search-icon" aria-hidden="true">
                <SharedIcon name="search" size={16} />
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="Search by name, category, or description"
              />
              {search ? (
                <button
                  type="button"
                  className="catalog-search-clear"
                  aria-label="Clear product search"
                  onClick={() => setSearch('')}
                >
                  <SharedIcon name="close" size={14} />
                </button>
              ) : null}
            </div>
          </label>

          <label className="catalog-field">
            <span>Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.currentTarget.value)}
            >
              <option value={ALL_CATEGORIES}>All categories</option>
              {categories.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="catalog-field">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.currentTarget.value as SortOrder)
              }
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Top Rated</option>
            </select>
          </label>
        </div>

        {!query.isPending && !query.isError ? (
          <span className="catalog-count-pill">
            Showing {products.length} of {allProducts.length}
          </span>
        ) : null}
      </div>

      {query.isPending ? (
        <section className="catalog-grid" aria-label="Loading catalog">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="catalog-skeleton-card">
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '100%', aspectRatio: '4 / 3' }}
              />
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '45%', blockSize: '1rem' }}
              />
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '85%', blockSize: '1.25rem' }}
              />
            </div>
          ))}
        </section>
      ) : query.isError ? (
        <StatusBanner
          tone="error"
          title="Unable to load the catalog"
          message="Please check your connection and try again."
          onAction={() => void query.refetch()}
        />
      ) : products.length === 0 ? (
        <StatusBanner
          tone="info"
          title="No products match your filters"
          message="Try clearing your search or choosing another category."
          actionLabel="Reset filters"
          onAction={() => {
            setSearch('');
            setCategory(ALL_CATEGORIES);
            setSortBy('featured');
          }}
        />
      ) : (
        <section className="catalog-grid" aria-label="Product catalog">
          {products.map((product) => {
            const isLowStock = product.stock < 20;
            return (
              <article key={product.id} className="product-card">
                <div className="product-card__media">
                  <img src={product.thumbnail} alt="" loading="lazy" />
                  <span
                    className="product-card__stock-badge"
                    data-low={isLowStock ? 'true' : 'false'}
                  >
                    {isLowStock
                      ? `Low stock (${product.stock})`
                      : `${product.stock} in stock`}
                  </span>
                </div>
                <div className="product-card__body">
                  <span className="product-card__category">
                    {product.category}
                  </span>
                  <h2>{product.title}</h2>
                  <p>{product.description}</p>
                  <div className="product-card__meta">
                    <span className="product-card__price">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="product-card__rating">
                      <SharedIcon name="star" size={14} />
                      <span>{product.rating.toFixed(1)}</span>
                    </span>
                  </div>
                  <div className="product-card__actions">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon="arrow-right"
                      onClick={() => setSelectedProduct(product)}
                    >
                      View details
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <dialog
        ref={dialogRef}
        className="catalog-dialog"
        aria-labelledby="org-catalog-dialog-title"
        onClose={() => setSelectedProduct(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setSelectedProduct(null);
          }
        }}
      >
        {selectedProduct ? (
          <div className="catalog-dialog__inner">
            <div className="catalog-dialog__header">
              <div>
                <span className="product-card__category">
                  {selectedProduct.category}
                </span>
                <h2 id="org-catalog-dialog-title">{selectedProduct.title}</h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                icon="close"
                aria-label="Close product details"
                onClick={() => setSelectedProduct(null)}
              />
            </div>

            {selectedProduct.thumbnail ? (
              <img
                src={selectedProduct.thumbnail}
                alt={selectedProduct.title}
                className="catalog-dialog__img"
              />
            ) : null}

            <p className="catalog-dialog__desc">
              {selectedProduct.description}
            </p>

            <div className="catalog-dialog__specs">
              <span className="catalog-count-pill">
                Price: ${selectedProduct.price.toFixed(2)}
              </span>
              <span className="catalog-count-pill">
                Rating: ★ {selectedProduct.rating.toFixed(1)}
              </span>
              <span className="catalog-count-pill">
                Inventory: {selectedProduct.stock} units
              </span>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}

export default CatalogScreen;
