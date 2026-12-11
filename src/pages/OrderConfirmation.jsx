import { Link, useLocation, Navigate } from "react-router-dom";
import "./OrderConfirmation.css";

function OrderConfirmation() {
  const location = useLocation();

  const order = location.state?.order;

  // Prevent access without a valid order
  if (!order || !order.orderNumber) {
    return <Navigate to="/products" replace />;
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(price) || 0);
  };

  return (
    <div className="order-confirmation-page">
      <div className="order-confirmation-card">
        <div className="confirmation-icon">✓</div>

        <h1>Order Placed Successfully!</h1>

        <p className="confirmation-message">
          Thank you for shopping with us. Your order has been received
          successfully.
        </p>

        <div className="confirmation-order-number">
          <span>Order Number</span>
          <strong>{order.orderNumber}</strong>
        </div>

        <div className="confirmation-order-details">
          <h2>Order Summary</h2>

          <div className="confirmation-items">
            {order.items.map((item, index) => (
              <div className="confirmation-item" key={item._id || index}>
                {/* Product Image */}
                <div className="confirmation-item-image">
                  <img
                    src={item.image || "/placeholder.png"}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.png";
                    }}
                  />
                </div>

                {/* Product Details */}
                <div className="confirmation-item-details">
                  <h3>{item.name}</h3>

                  {item.selectedSize && (
                    <p>
                      <span>Size:</span> {item.selectedSize}
                    </p>
                  )}

                  {item.selectedColor && (
                    <p>
                      <span>Colour:</span> {item.selectedColor}
                    </p>
                  )}

                  <p>
                    <span>Quantity:</span> {item.quantity}
                  </p>
                </div>

                {/* Product Price */}
                <div className="confirmation-item-price">
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="confirmation-total">
            <span>Total Amount</span>
            <strong>{formatPrice(order.totalAmount)}</strong>
          </div>
        </div>

        <div className="confirmation-customer">
          <h2>Customer Information</h2>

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
        </div>

        <div className="confirmation-status">
          <span>Order Status</span>
          <strong>{order.status}</strong>
        </div>

        <div className="confirmation-actions">
          <Link to="/products" className="continue-shopping-button">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
