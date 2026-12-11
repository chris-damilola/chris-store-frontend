import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productsResponse, ordersResponse] = await Promise.all([
          api.get("/products?limit=50"),
          api.get("/orders?limit=50"),
        ]);

        const productData = productsResponse.data;
        const orderData = ordersResponse.data;

        const orders = Array.isArray(orderData.data) ? orderData.data : [];

        setStats({
          totalProducts: productData.total ?? orders.length,
          totalOrders: orderData.total ?? orders.length,
          pendingOrders: orders.filter((order) => order.status === "pending")
            .length,
        });

        setRecentOrders(orders.slice(0, 5));
      } catch (err) {
        console.error("Dashboard error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatPrice = (amount) => {
    return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
  };

  if (loading) {
    return <div className="admin-dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome to your store administration panel.</p>
        </div>
      </div>

      {error && <div className="admin-dashboard-error">{error}</div>}

      {/* Statistics */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <h3>Total Products</h3>
          <p>{stats.totalProducts}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Orders</h3>
          <p>{stats.totalOrders}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Pending Orders</h3>
          <p>{stats.pendingOrders}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <section className="admin-quick-actions">
        <h2>Quick Actions</h2>

        <div className="admin-action-buttons">
          <Link to="/admin/products">Manage Products</Link>

          <Link to="/admin/products/add">Add New Product</Link>

          <Link to="/admin/orders">Manage Orders</Link>

          <Link to="/admin/settings">Business Settings</Link>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="admin-recent-orders">
        <h2>Recent Orders</h2>

        {recentOrders.length === 0 ? (
          <p>No orders available yet.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>{order.orderNumber}</td>

                    <td>{order.totalItems}</td>

                    <td>{formatPrice(order.totalAmount)}</td>

                    <td>
                      <span className={`order-status ${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
