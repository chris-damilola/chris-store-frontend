import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./AdminProducts.css";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products?page=1&limit=50");

      const result = response.data;

      const productList = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.products)
          ? result.data.products
          : Array.isArray(result.products)
            ? result.products
            : [];

      setProducts(productList);
    } catch (err) {
      console.error("Error fetching products:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(productId);

      await api.delete(`/products/${productId}`);

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product._id !== productId),
      );

      alert("Product deleted successfully.");
    } catch (err) {
      console.error("Error deleting product:", err);

      alert(err.response?.data?.message || "Unable to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) {
      return {
        label: "Out of Stock",
        className: "out-of-stock",
      };
    }

    if (stock <= 5) {
      return {
        label: "Low Stock",
        className: "low-stock",
      };
    }

    return {
      label: "In Stock",
      className: "in-stock",
    };
  };

  if (loading) {
    return <div className="admin-products-loading">Loading products...</div>;
  }

  return (
    <div className="admin-products-page">
      <div className="admin-products-header">
        <div>
          <h1>Products</h1>
          <p>Manage the products available in your store.</p>
        </div>

        <Link to="/admin/products/add" className="add-product-btn">
          + Add New Product
        </Link>
      </div>

      {error && (
        <div className="admin-products-error">
          {error}
          <button onClick={fetchProducts}>Try Again</button>
        </div>
      )}

      {!error && products.length === 0 && (
        <div className="no-products">
          <h3>No products found</h3>
          <p>Add your first product to get started.</p>

          <Link to="/admin/products/add">Add Product</Link>
        </div>
      )}

      {products.length > 0 && (
        <div className="admin-products-table-wrapper">
          <table className="admin-products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Stock Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => {
                const image =
                  product.images?.[0]?.url ||
                  product.images?.[0] ||
                  product.image ||
                  "";

                const stock = Number(product.stock ?? product.quantity ?? 0);

                const stockStatus = getStockStatus(stock);

                return (
                  <tr key={product._id}>
                    <td>
                      {image ? (
                        <img
                          src={image}
                          alt={product.name}
                          className="admin-product-image"
                        />
                      ) : (
                        <div className="no-product-image">No Image</div>
                      )}
                    </td>

                    <td>{product.name}</td>

                    <td>
                      ₦{Number(product.price || 0).toLocaleString("en-NG")}
                    </td>

                    <td>{stock}</td>

                    <td>
                      <span className={`stock-status ${stockStatus.className}`}>
                        {stockStatus.label}
                      </span>
                    </td>

                    <td className="admin-product-actions">
                      <Link
                        to={`/admin/products/edit/${product._id}`}
                        className="edit-product-btn"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDelete(product._id)}
                        disabled={deletingId === product._id}
                        className="delete-product-btn"
                      >
                        {deletingId === product._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
