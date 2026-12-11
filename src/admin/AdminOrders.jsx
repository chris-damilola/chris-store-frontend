import { useCallback, useEffect, useState } from "react";

import {
  getAllOrders,
  confirmOrder,
  cancelOrder,
  updateOrderStatus,
  updatePaymentStatus,
} from "../services/orderService";

import "./AdminOrders.css";

function AdminOrders() {
  // ================================
  // STATES
  // ================================

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
  });
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(10);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // ================================
  // FORMAT CURRENCY
  // ================================

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(price) || 0);
  };

  // ================================
  // FORMAT DATE
  // ================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // ================================
  // FETCH ORDERS
  // ================================

  const fetchOrders = useCallback(
    async (
      page = currentPage,
      limit = ordersPerPage,
      search = searchTerm,
      status = statusFilter,
      payment = paymentFilter,
    ) => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          limit,
        };

        // Search filter
        if (search.trim()) {
          params.search = search.trim();
        }

        // Order status filter
        if (status !== "all") {
          params.status = status;
        }

        // Payment status filter
        if (payment !== "all") {
          params.paymentStatus = payment;
        }

        const response = await getAllOrders(params);
        setStatistics({
          totalOrders: response?.statistics?.totalOrders ?? 0,
          pendingOrders: response?.statistics?.pendingOrders ?? 0,
          completedOrders: response?.statistics?.completedOrders ?? 0,
          totalRevenue: response?.statistics?.totalRevenue ?? 0,
        });

        console.log("Orders API response:", response);

        const orderList = Array.isArray(response?.data) ? response.data : [];

        setOrders(orderList);

        setPagination({
          currentPage: response?.pagination?.currentPage ?? page,
          totalPages: response?.pagination?.totalPages ?? 1,
          total:
            response?.total ?? response?.pagination?.total ?? orderList.length,
          hasNextPage: response?.pagination?.hasNextPage ?? false,
          hasPreviousPage: response?.pagination?.hasPreviousPage ?? false,
        });
      } catch (error) {
        console.error("Fetch orders error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load orders. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [currentPage, ordersPerPage, searchTerm, statusFilter, paymentFilter],
  );

  // ================================
  // LOAD ORDERS
  // ================================

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      fetchOrders();
    }, 400);

    return () => clearTimeout(delaySearch);
  }, [fetchOrders]);

  // ================================
  // REFRESH ORDERS
  // ================================

  const handleRefresh = () => {
    fetchOrders();
  };

  // ================================
  // CONFIRM ORDER
  // ================================

  const handleConfirmOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to confirm this order? Stock will be deducted.",
    );

    if (!confirmed) return;

    try {
      setUpdatingId(orderId);

      await confirmOrder(orderId);

      alert("Order confirmed successfully.");

      await fetchOrders();
    } catch (error) {
      console.error("Error confirming order:", error);

      alert(error.response?.data?.message || "Failed to confirm order.");
    } finally {
      setUpdatingId(null);
    }
  };

  // ================================
  // CANCEL ORDER
  // ================================

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setUpdatingId(orderId);

      await cancelOrder(orderId);

      alert("Order cancelled successfully.");

      await fetchOrders();
    } catch (error) {
      console.error("Error cancelling order:", error);

      alert(error.response?.data?.message || "Failed to cancel order.");
    } finally {
      setUpdatingId(null);
    }
  };

  // ================================
  // UPDATE ORDER STATUS
  // ================================

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      await updateOrderStatus(orderId, status);

      alert("Order status updated successfully.");

      await fetchOrders();
    } catch (error) {
      console.error("Error updating order status:", error);

      alert(error.response?.data?.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // ================================
  // UPDATE PAYMENT STATUS
  // ================================

  const handlePaymentUpdate = async (orderId, paymentStatus) => {
    if (paymentStatus !== "paid") return;

    const confirmed = window.confirm(
      "Are you sure you want to mark this order as paid?",
    );

    if (!confirmed) return;

    try {
      setUpdatingId(orderId);

      await updatePaymentStatus(orderId, paymentStatus);

      alert("Payment status updated successfully.");

      await fetchOrders();
    } catch (error) {
      console.error("Error updating payment status:", error);

      alert(
        error.response?.data?.message || "Failed to update payment status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ================================
  // CONTACT CUSTOMER ON WHATSAPP
  // ================================

  const handleContactCustomer = (order) => {
    if (!order.customerPhone) {
      alert("This customer has no phone number.");
      return;
    }

    let phone = String(order.customerPhone).replace(/\D/g, "");

    if (phone.startsWith("0")) {
      phone = "234" + phone.slice(1);
    } else if (phone.length === 10) {
      phone = "234" + phone;
    }

    if (!phone.startsWith("234") || phone.length !== 13) {
      alert("Please check this customer's phone number.");
      return;
    }

    const message = `Hello ${order.customerName || "Customer"},

We are contacting you regarding your order ${order.orderNumber || ""}.

How can we assist you with your order?

Thank you for shopping with us.`;

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
      message,
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  // ================================
  // SUMMARY STATISTICS
  // ================================

  const pendingOrders = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "completed",
  ).length;

  const orderValue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

  // ================================
  // RENDER
  // ================================

  return (
    <div className="admin-orders-page">
      {/* HEADER */}

      <div className="admin-orders-header">
        <div>
          <h1>Manage Orders</h1>

          <p>View, manage and track customer orders.</p>
        </div>

        <button
          type="button"
          className="refresh-orders-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="admin-orders-error">
          <p>{error}</p>

          <button type="button" onClick={handleRefresh}>
            Try Again
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="admin-orders-summary">
        <div className="summary-card">
          <h3>Total Orders</h3>
          <p>{statistics.totalOrders}</p>
        </div>

        <div className="summary-card">
          <h3>Pending Orders</h3>
          <p>{statistics.pendingOrders}</p>
        </div>

        <div className="summary-card">
          <h3>Completed Orders</h3>
          <p>{statistics.completedOrders}</p>
        </div>

        <div className="summary-card">
          <h3>Order Value (Current Page)</h3>
          <p>
            {new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: "NGN",
              maximumFractionDigits: 2,
            }).format(statistics.totalRevenue)}
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="admin-orders-filters">
        <input
          type="text"
          placeholder="Search order number, customer name or phone..."
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={paymentFilter}
          onChange={(event) => {
            setPaymentFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Payments</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
      </div>

      {/* LOADING INDICATOR */}

      {loading && <div className="admin-orders-loading">Loading orders...</div>}

      {/* ORDERS LIST */}

      {!loading && orders.length === 0 ? (
        <div className="admin-orders-empty">
          <h3>No orders found</h3>

          <p>
            {searchTerm || statusFilter !== "all" || paymentFilter !== "all"
              ? "No orders match your search or selected filters."
              : "There are currently no orders."}
          </p>
        </div>
      ) : (
        !loading && (
          <div className="admin-orders-list">
            {orders.map((order) => (
              <div className="admin-order-card" key={order._id}>
                {/* ORDER HEADER */}

                <div className="admin-order-card-header">
                  <div>
                    <h3>Order #{order.orderNumber}</h3>

                    <p>{formatDate(order.createdAt)}</p>
                  </div>

                  <span className={`order-status ${order.status}`}>
                    {order.status}
                  </span>
                </div>

                {/* CUSTOMER INFORMATION */}

                <div className="admin-order-customer">
                  <h4>Customer Information</h4>

                  <p>
                    <strong>Name:</strong> {order.customerName}
                  </p>

                  <p>
                    <strong>Phone:</strong> {order.customerPhone}
                  </p>

                  {order.deliveryAddress && (
                    <p>
                      <strong>Delivery Address:</strong> {order.deliveryAddress}
                    </p>
                  )}

                  <button
                    type="button"
                    className="contact-customer-btn"
                    onClick={() => handleContactCustomer(order)}
                  >
                    Contact Customer on WhatsApp
                  </button>
                </div>

                {/* ORDER ITEMS */}

                <div className="admin-order-items">
                  <h4>Ordered Products</h4>

                  {order.items?.map((item, index) => (
                    <div
                      className="admin-order-item"
                      key={`${item.productId || item._id || item.name}-${index}`}
                    >
                      <div className="admin-order-item-image">
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          <div className="no-order-image">No image</div>
                        )}
                      </div>

                      <div className="admin-order-item-details">
                        <h5>{item.name}</h5>

                        <p>Price: {formatPrice(item.price)}</p>

                        {item.size && <p>Size: {item.size}</p>}

                        {item.color && <p>Color: {item.color}</p>}

                        <p>Quantity: {item.quantity}</p>
                      </div>

                      <div className="admin-order-item-subtotal">
                        <strong>
                          {formatPrice(
                            item.subtotal ??
                              Number(item.price || 0) *
                                Number(item.quantity || 0),
                          )}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ORDER TOTAL */}

                <div className="admin-order-total">
                  <div>
                    <span>Total Items:</span>

                    <strong>{order.totalItems}</strong>
                  </div>

                  <div>
                    <span>Order Total:</span>

                    <strong>{formatPrice(order.totalAmount)}</strong>
                  </div>
                </div>

                {/* PAYMENT INFORMATION */}

                <div className="admin-order-payment">
                  <div>
                    <strong>Payment Status:</strong>

                    <span className={`payment-status ${order.paymentStatus}`}>
                      {order.paymentStatus}
                    </span>
                  </div>

                  <select
                    value={order.paymentStatus || "unpaid"}
                    onChange={(event) =>
                      handlePaymentUpdate(order._id, event.target.value)
                    }
                    disabled={
                      updatingId === order._id || order.paymentStatus === "paid"
                    }
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>

                {/* ORDER ACTIONS */}

                <div className="admin-order-actions">
                  {order.status === "pending" && (
                    <button
                      type="button"
                      className="confirm-order-btn"
                      onClick={() => handleConfirmOrder(order._id)}
                      disabled={updatingId === order._id}
                    >
                      Confirm Order
                    </button>
                  )}

                  {order.status === "confirmed" && (
                    <button
                      type="button"
                      className="process-order-btn"
                      onClick={() =>
                        handleStatusUpdate(order._id, "processing")
                      }
                      disabled={updatingId === order._id}
                    >
                      Process Order
                    </button>
                  )}

                  {order.status === "processing" && (
                    <button
                      type="button"
                      className="complete-order-btn"
                      onClick={() => handleStatusUpdate(order._id, "completed")}
                      disabled={updatingId === order._id}
                    >
                      Complete Order
                    </button>
                  )}

                  {(order.status === "pending" ||
                    order.status === "confirmed") && (
                    <button
                      type="button"
                      className="cancel-order-btn"
                      onClick={() => handleCancelOrder(order._id)}
                      disabled={updatingId === order._id}
                    >
                      Cancel Order
                    </button>
                  )}

                  {updatingId === order._id && (
                    <span className="order-updating">Updating...</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* PAGINATION */}

      {!loading && pagination.total > 0 && (
        <div className="admin-orders-pagination">
          <div className="pagination-info">
            Showing page {pagination.currentPage} of {pagination.totalPages} (
            {pagination.total} orders)
          </div>

          <div className="pagination-controls">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage || loading}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Previous
            </button>

            <span className="current-page">{pagination.currentPage}</span>

            <button
              type="button"
              disabled={!pagination.hasNextPage || loading}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Next
            </button>
          </div>

          <div className="pagination-limit">
            <label htmlFor="orders-per-page">Orders per page:</label>

            <select
              id="orders-per-page"
              value={ordersPerPage}
              onChange={(event) => {
                setOrdersPerPage(Number(event.target.value));

                setCurrentPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
