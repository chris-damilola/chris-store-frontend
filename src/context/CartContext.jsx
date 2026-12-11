import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("business-store-cart");

      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Failed to load cart:", error);
      return [];
    }
  });

  // Save cart whenever items change
  useEffect(() => {
    localStorage.setItem("business-store-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Add product to cart
  const addToCart = (product, selectedSize, selectedColor, quantity) => {
    const normalizedSize = selectedSize || "";
    const normalizedColor = selectedColor || "";
    const normalizedQuantity = Number(quantity);
    const availableStock = Number(product?.stock ?? 0);

    if (
      !product?._id ||
      !Number.isInteger(normalizedQuantity) ||
      normalizedQuantity < 1
    ) {
      return false;
    }

    // Calculate all quantities already in the cart for this product.
    // Stock is shared across every size and colour.
    const totalProductQuantity = cartItems
      .filter((item) => item.productId === product._id)
      .reduce((total, item) => total + Number(item.quantity), 0);

    if (totalProductQuantity + normalizedQuantity > availableStock) {
      return false;
    }

    const existingItem = cartItems.find(
      (item) =>
        item.productId === product._id &&
        item.selectedSize === normalizedSize &&
        item.selectedColor === normalizedColor,
    );

    if (existingItem) {
      setCartItems((previousItems) =>
        previousItems.map((item) =>
          item.productId === product._id &&
          item.selectedSize === normalizedSize &&
          item.selectedColor === normalizedColor
            ? {
                ...item,
                stock: availableStock,
                quantity: item.quantity + normalizedQuantity,
              }
            : item,
        ),
      );
    } else {
      const newItem = {
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images?.[0]?.url || "",
        selectedSize: normalizedSize,
        selectedColor: normalizedColor,
        quantity: normalizedQuantity,
        stock: availableStock,
      };

      setCartItems((previousItems) => [...previousItems, newItem]);
    }

    return true;
  };

  // Update product quantity
  const updateQuantity = (productId, size, color, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return false;
    }

    const currentItem = cartItems.find(
      (item) =>
        item.productId === productId &&
        item.selectedSize === (size || "") &&
        item.selectedColor === (color || ""),
    );

    if (!currentItem) {
      return false;
    }

    const availableStock = Number(currentItem.stock ?? Infinity);

    // Calculate quantities belonging to other selections of this product.
    const otherProductQuantity = cartItems
      .filter(
        (item) =>
          item.productId === productId &&
          !(
            item.selectedSize === (size || "") &&
            item.selectedColor === (color || "")
          ),
      )
      .reduce((total, item) => total + Number(item.quantity), 0);

    if (quantity + otherProductQuantity > availableStock) {
      return false;
    }

    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.productId === productId &&
        item.selectedSize === (size || "") &&
        item.selectedColor === (color || "")
          ? { ...item, quantity }
          : item,
      ),
    );

    return true;
  };

  // Remove product from cart
  const removeFromCart = (productId, size, color) => {
    setCartItems((previousItems) =>
      previousItems.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.selectedSize === (size || "") &&
            item.selectedColor === (color || "")
          ),
      ),
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Calculate cart total
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  // Calculate total quantity
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
