import { createOrder } from "../services/orderService";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getBusiness } from "../services/businessService";

function Cart() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart();
  const navigate = useNavigate();
  const [business, setBusiness] = useState(null);
  const [businessLoading, setBusinessLoading] = useState(true);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [customerDetails, setCustomerDetails] = useState({
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
  });

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;

    setCustomerDetails((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  // Fetch business information
  useEffect(() => {
    let cancelled = false;

    const fetchBusiness = async () => {
      try {
        const data = await getBusiness();

        if (!cancelled) {
          setBusiness(data);
        }
      } catch (error) {
        console.error("Failed to fetch business:", error);
      } finally {
        if (!cancelled) {
          setBusinessLoading(false);
        }
      }
    };

    fetchBusiness();

    return () => {
      cancelled = true;
    };
  }, []);

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(price);
  };

  // Calculate total quantity of a product across all size and colour selections
  const getTotalProductQuantity = (productId) => {
    return cartItems
      .filter((item) => item.productId === productId)
      .reduce((total, item) => total + Number(item.quantity), 0);
  };

  // Calculate remaining general stock
  const getRemainingStock = (item) => {
    if (item.stock === undefined || item.stock === null) {
      return null;
    }

    return Math.max(
      0,
      Number(item.stock) - getTotalProductQuantity(item.productId),
    );
  };

  // Increase quantity
  const increaseQuantity = (item) => {
    const remainingStock = getRemainingStock(item);

    if (remainingStock !== null && remainingStock <= 0) {
      setOrderError("You have reached the available stock for this product.");
      return;
    }

    const updated = updateQuantity(
      item.productId,
      item.selectedSize,
      item.selectedColor,
      item.quantity + 1,
    );

    if (!updated) {
      setOrderError("You cannot exceed the available stock for this product.");
      return;
    }

    setOrderError("");
  };
  // Decrease quantity
  const decreaseQuantity = (item) => {
    if (item.quantity > 1) {
      updateQuantity(
        item.productId,
        item.selectedSize,
        item.selectedColor,
        item.quantity - 1,
      );

      setOrderError("");
    }
  };

  // Remove product
  const handleRemove = (item) => {
    removeFromCart(item.productId, item.selectedSize, item.selectedColor);

    setOrderError("");
  };

  // Clear cart
  const handleClearCart = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your cart?",
    );

    if (confirmed) {
      clearCart();
      setOrderError("");
    }
  };

  // Validate cart before checkout
  const validateCart = () => {
    if (!cartItems.length) {
      return "Your cart is empty.";
    }

    for (const item of cartItems) {
      if (!item.productId) {
        return "A product in your cart has an invalid ID.";
      }

      if (
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return `Invalid quantity for ${item.name}.`;
      }

      if (!item.name) {
        return "A product in your cart has an invalid name.";
      }
    }

    return null;
  };

  // Generate WhatsApp order
  const handleWhatsAppOrder = async () => {
    // Prevent duplicate submissions
    if (isSubmittingOrder) return;

    setOrderError("");

    // Validate cart
    const validationError = validateCart();

    if (validationError) {
      setOrderError(validationError);
      return;
    }

    // Validate customer details
    if (customerDetails.customerName.trim().length < 2) {
      setOrderError("Please enter your full name.");
      return;
    }

    if (
      !/^\+?[0-9\s()-]{7,20}$/.test(customerDetails.customerPhone.trim()) ||
      customerDetails.customerPhone.replace(/\D/g, "").length < 7
    ) {
      setOrderError("Please enter a valid phone number.");
      return;
    }
    // Validate business WhatsApp number
    if (!business?.whatsappNumber) {
      setOrderError("WhatsApp ordering is currently unavailable.");
      return;
    }

    const whatsappNumber = business.whatsappNumber.replace(/\D/g, "");

    if (!whatsappNumber) {
      setOrderError("The business WhatsApp number is invalid.");
      return;
    }

    // Open a blank tab before awaiting the API request
    const whatsappWindow = window.open("about:blank", "_blank");

    if (!whatsappWindow) {
      setOrderError(
        "Please allow pop-ups in your browser to continue with WhatsApp ordering.",
      );
      return;
    }

    setIsSubmittingOrder(true);

    try {
      // Send product IDs and quantities
      console.log("Cart items before checkout:", cartItems);

      const orderData = {
        customerName: customerDetails.customerName.trim(),
        customerPhone: customerDetails.customerPhone.trim(),
        deliveryAddress: customerDetails.deliveryAddress.trim(),

        items: cartItems.map((item) => ({
          productId: item.productId,
          selectedSize: item.selectedSize || "",
          selectedColor: item.selectedColor || "",
          quantity: Number(item.quantity),
        })),
      };
      console.log("Order data being sent:", orderData);

      // Create order in MongoDB
      const response = await createOrder(orderData);

      const order = response.data?.data || response.data;

      if (
        !order ||
        !order.orderNumber ||
        !Array.isArray(order.items) ||
        order.items.length === 0
      ) {
        throw new Error("The server returned an invalid order response.");
      }

      // Build WhatsApp message
      let message = `Hello ${business.businessName || "there"}!\n\n`;

      message += `Customer Name: ${order.customerName}\n`;
      message += `Phone Number: ${order.customerPhone}\n`;

      if (order.deliveryAddress) {
        message += `Delivery Address: ${order.deliveryAddress}\n`;
      }

      message += "\n";
      message += "I would like to place an order.\n\n";

      message += `Order Number: ${order.orderNumber}\n\n`;

      message += "ORDER DETAILS\n";

      order.items.forEach((item, index) => {
        message += `\n${index + 1}. ${item.name}\n`;

        if (item.selectedSize) {
          message += `Size: ${item.selectedSize}\n`;
        }

        if (item.selectedColor) {
          message += `Colour: ${item.selectedColor}\n`;
        }

        message += `Quantity: ${item.quantity}\n`;

        message += `Unit Price: ${formatPrice(item.price)}\n`;

        message += `Subtotal: ${formatPrice(item.subtotal)}\n`;

        // Include product image
        const imageUrl =
          typeof item.image === "string" ? item.image : item.image?.url || "";

        if (imageUrl) {
          message += `Product Image: ${imageUrl}\n`;
        } else {
          message += "Product Image: Not available\n";
        }
      });

      message += `\nTotal Items: ${order.totalItems}\n`;

      message += `Total Amount: ${formatPrice(order.totalAmount)}\n\n`;

      message +=
        "Please confirm product availability and delivery details. Thank you!";

      // Generate WhatsApp URL
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        message,
      )}`;

      // Redirect already-opened tab to WhatsApp
      whatsappWindow.location.href = whatsappUrl;

      // Clear the cart after successful order creation
      clearCart();

      // Redirect customer to order confirmation page
      navigate("/order-confirmation", {
        state: {
          order,
        },
      });
    } catch (error) {
      console.error("Order creation failed:", error);
      console.error("Backend error response:", error.response?.data);

      setOrderError(
        error.response?.data?.message ||
          error.message ||
          "Unable to create your order. Please try again.",
      );

      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="empty-cart">
          <h1>Your Cart Is Empty</h1>

          <p>You haven't added any products to your cart yet.</p>

          <Link to="/products" className="continue-shopping-button">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>

      <p className="cart-item-count">
        You have {cartCount} item(s) in your cart.
      </p>

      <div className="cart-container">
        {/* Cart Items */}
        <div className="cart-items">
          {cartItems.map((item) => (
            <div
              className="cart-item"
              key={`${item.productId}-${item.selectedSize}-${item.selectedColor}`}
            >
              <div className="cart-item-image">
                <img src={item.image || "/placeholder.png"} alt={item.name} />
              </div>

              <div className="cart-item-info">
                <h3>{item.name}</h3>

                <p className="cart-item-price">{formatPrice(item.price)}</p>

                {item.selectedSize && <p>Size: {item.selectedSize}</p>}

                {item.selectedColor && <p>Colour: {item.selectedColor}</p>}

                {/* Quantity */}
                <div className="cart-quantity">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(item)}
                    disabled={item.quantity <= 1 || isSubmittingOrder}
                  >
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => increaseQuantity(item)}
                    disabled={
                      isSubmittingOrder ||
                      (getRemainingStock(item) !== null &&
                        getRemainingStock(item) <= 0)
                    }
                  >
                    +
                  </button>
                </div>

                <p className="cart-item-subtotal">
                  Subtotal: {formatPrice(item.price * item.quantity)}
                </p>

                {getRemainingStock(item) !== null && (
                  <p className="cart-stock-message">
                    {getRemainingStock(item) > 0
                      ? `${getRemainingStock(item)} unit(s) remaining`
                      : "Maximum available stock reached"}
                  </p>
                )}

                <button
                  type="button"
                  className="remove-item-button"
                  onClick={() => handleRemove(item)}
                  disabled={isSubmittingOrder}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="clear-cart-button"
            onClick={handleClearCart}
            disabled={isSubmittingOrder}
          >
            Clear Cart
          </button>
        </div>

        {/* Order Summary */}
        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="checkout-customer-details">
            <h3>Customer Information</h3>

            <div className="checkout-form-group">
              <label htmlFor="customerName">Full Name *</label>

              <input
                type="text"
                id="customerName"
                name="customerName"
                placeholder="Enter your full name"
                value={customerDetails.customerName}
                onChange={handleCustomerChange}
                maxLength={80}
                required
              />
            </div>

            <div className="checkout-form-group">
              <label htmlFor="customerPhone">Phone Number *</label>

              <input
                type="tel"
                id="customerPhone"
                name="customerPhone"
                placeholder="e.g. 08012345678"
                value={customerDetails.customerPhone}
                onChange={handleCustomerChange}
                required
              />
            </div>

            <div className="checkout-form-group">
              <label htmlFor="deliveryAddress">Delivery Address</label>

              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                placeholder="Enter your delivery address (optional)"
                value={customerDetails.deliveryAddress}
                onChange={handleCustomerChange}
                rows={3}
              />
            </div>
          </div>
          <div className="summary-row">
            <span>Total Items</span>
            <span>{cartCount}</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>

          <hr />

          <div className="summary-total">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>

          <p className="cart-note">
            Delivery charges, if applicable, will be confirmed by the business.
          </p>

          {/* Checkout Error */}
          {orderError && (
            <p className="whatsapp-error" role="alert">
              {orderError}
            </p>
          )}

          {/* WhatsApp Checkout */}
          <button
            type="button"
            className="whatsapp-order-button"
            onClick={handleWhatsAppOrder}
            disabled={
              businessLoading || !business?.whatsappNumber || isSubmittingOrder
            }
          >
            {businessLoading
              ? "Loading..."
              : isSubmittingOrder
                ? "Processing Your Order..."
                : "Order via WhatsApp"}
          </button>

          {!businessLoading && !business?.whatsappNumber && (
            <p className="whatsapp-error">
              WhatsApp ordering is unavailable because the business WhatsApp
              number has not been configured.
            </p>
          )}

          <Link to="/products" className="continue-shopping-link">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
