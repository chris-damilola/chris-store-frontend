import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { getProducts } from "../services/productService";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "createdAt",
    order: "desc",
  });

  const fetchProducts = async (currentFilters, page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts({
        ...currentFilters,
        page,
        limit: 12,
      });

      setProducts(response.data || []);
      setPagination(response.pagination || null);
      setCurrentPage(page);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Load products when the page opens or URL search changes.
  useEffect(() => {
    const search = searchParams.get("search") || "";

    setFilters((previousFilters) => ({
      ...previousFilters,
      search,
    }));

    fetchProducts({
      search,
      category: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "createdAt",
      order: "desc",
    });
  }, [searchParams]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const search = filters.search.trim();

    setSearchParams(search ? { search } : {});
    fetchProducts(filters, 1);
  };

  const handleReset = () => {
    const defaultFilters = {
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "createdAt",
      order: "desc",
    };

    setFilters(defaultFilters);
    setSearchParams({});
    fetchProducts(defaultFilters);
  };

  return (
    <div className="products-page">
      <div className="products-heading">
        <p className="section-kicker">The whole collection</p>
        <h1>Find your new favorite.</h1>
        <p>Good finds, thoughtful details, and something for every kind of day.</p>
      </div>

      <form
        className="product-filters"
        onSubmit={handleSearch}
        aria-label="Search and filter products"
      >
        <input
          type="text"
          name="search"
          aria-label="Search products"
          placeholder="Search products..."
          value={filters.search}
          onChange={handleChange}
        />

        <input
          type="text"
          name="category"
          aria-label="Filter by category"
          placeholder="Category"
          value={filters.category}
          onChange={handleChange}
        />

        <input
          type="number"
          name="minPrice"
          aria-label="Minimum price"
          placeholder="Minimum price"
          min="0"
          value={filters.minPrice}
          onChange={handleChange}
        />

        <input
          type="number"
          name="maxPrice"
          aria-label="Maximum price"
          placeholder="Maximum price"
          min="0"
          value={filters.maxPrice}
          onChange={handleChange}
        />

        <select
          name="sortBy"
          aria-label="Sort products by"
          value={filters.sortBy}
          onChange={handleChange}
        >
          <option value="createdAt">Newest</option>
          <option value="price">Price</option>
          <option value="name">Name</option>
        </select>

        <select
          name="order"
          aria-label="Sort direction"
          value={filters.order}
          onChange={handleChange}
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>

        <button type="submit">Search</button>

        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </form>

      {loading ? (
        <p>Loading products...</p>
      ) : error ? (
        <p>{error}</p>
      ) : products.length === 0 ? (
        <p className="empty-products">No products match your search.</p>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={!pagination.hasPreviousPage}
            onClick={() => fetchProducts(filters, currentPage - 1)}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {pagination.totalPages}
          </span>

          <button
            disabled={!pagination.hasNextPage}
            onClick={() => fetchProducts(filters, currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Products;
