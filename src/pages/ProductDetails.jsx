import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getProducts, getSingleProduct } from "../services/productService";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, cartItems } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [recentlyViewedError, setRecentlyViewedError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [showImagePreview, setShowImagePreview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [successMessage, setSuccessMessage] = useState("");

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSingleProduct(id);

        setProduct(data);
        setSelectedImage(0);
        setShowImagePreview(false);
        setSelectedSize("");
        setSelectedColor("");
        setQuantity(1);
        setSuccessMessage("");
      } catch (error) {
        console.error("Failed to fetch product:", error);
        setError("Unable to retrieve this product.");
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Keep recently viewed items in sync with products that are still available.
  useEffect(() => {
    if (!product) return;

    let cancelled = false;
    setRecentlyViewed([]);
    setRecentlyViewedError("");

    const updateRecentlyViewed = async () => {
      let savedProducts = [];

      try {
        const parsedProducts = JSON.parse(
          localStorage.getItem("recentlyViewed") || "[]",
        );

        if (Array.isArray(parsedProducts)) {
          savedProducts = parsedProducts;
        } else {
          console.error("Recently viewed products are not stored as a list.");
        }
      } catch (error) {
        console.error("Failed to read recently viewed products:", error);
      }

      const seenProductIds = new Set([product._id]);
      const productCandidates = [];

      for (const savedProduct of savedProducts) {
        if (
          !savedProduct ||
          typeof savedProduct._id !== "string" ||
          seenProductIds.has(savedProduct._id)
        ) {
          continue;
        }

        seenProductIds.add(savedProduct._id);
        productCandidates.push(savedProduct);

        if (productCandidates.length === 4) break;
      }

      const checkedProducts = await Promise.all(
        productCandidates.map(async (savedProduct) => {
          try {
            return {
              status: "available",
              product: await getSingleProduct(savedProduct._id),
            };
          } catch (error) {
            if (error.response?.status === 404) {
              return { status: "deleted", product: savedProduct };
            }

            console.error(
              "Failed to verify a recently viewed product:",
              error,
            );
            return { status: "unverified", product: savedProduct };
          }
        }),
      );

      if (cancelled) return;

      const productsToKeep = checkedProducts
        .filter((result) => result.status !== "deleted")
        .map((result) => result.product);
      const availableProducts = checkedProducts
        .filter((result) => result.status === "available")
        .map((result) => result.product);
      const updatedProducts = [product, ...productsToKeep].slice(0, 5);

      localStorage.setItem("recentlyViewed", JSON.stringify(updatedProducts));
      setRecentlyViewed([product, ...availableProducts].slice(0, 5));
      setRecentlyViewedError(
        checkedProducts.some((result) => result.status === "unverified")
          ? "Some recently viewed products could not be checked right now."
          : "",
      );
    };

    updateRecentlyViewed();

    return () => {
      cancelled = true;
    };
  }, [product]);

  // Update browser title and SEO description
  useEffect(() => {
    if (!product) return;

    document.title = `${product.name} | ${product.category}`;

    let metaDescription = document.querySelector('meta[name="description"]');

    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }

    metaDescription.content =
      product.shortDescription ||
      product.description?.substring(0, 160) ||
      `Discover ${product.name} in our online store.`;

    return () => {
      document.title = "My Business Store";
    };
  }, [product]);

  // Fetch related products from the same category
  useEffect(() => {
    if (!product?.category) {
      setRelatedProducts([]);
      return;
    }

    let cancelled = false;

    const fetchRelatedProducts = async () => {
      try {
        const response = await getProducts({
          category: product.category,
          page: 1,
          limit: 10,
        });

        const products = Array.isArray(response)
          ? response
          : Array.isArray(response.data)
            ? response.data
            : Array.isArray(response.data?.data)
              ? response.data.data
              : Array.isArray(response.products)
                ? response.products
                : [];

        const filteredProducts = products
          .filter(
            (item) => item._id !== product._id && item.status === "active",
          )
          .slice(0, 4);

        if (!cancelled) {
          setRelatedProducts(filteredProducts);
        }
      } catch (error) {
        console.error("Failed to fetch related products:", error);

        if (!cancelled) {
          setRelatedProducts([]);
        }
      }
    };

    fetchRelatedProducts();

    return () => {
      cancelled = true;
    };
  }, [product]);

  // Close preview and navigate images using keyboard
  useEffect(() => {
    if (!showImagePreview) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowImagePreview(false);
      }

      if (event.key === "ArrowRight") {
        nextImage();
      }

      if (event.key === "ArrowLeft") {
        previousImage();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [showImagePreview, selectedImage, product]);

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(price);
  };

  // Navigate to next image
  const nextImage = () => {
    const images = product?.images || [];

    if (images.length <= 1) return;

    setSelectedImage((previous) => (previous + 1) % images.length);
  };

  // Navigate to previous image
  const previousImage = () => {
    const images = product?.images || [];

    if (images.length <= 1) return;

    setSelectedImage(
      (previous) => (previous - 1 + images.length) % images.length,
    );
  };

  // Check whether required product options have been selected
  const optionsSelected =
    (!product?.sizes?.length || selectedSize) &&
    (!product?.colors?.length || selectedColor);

  // All size and colour combinations share general product stock
  const availableStock = Number(product?.stock ?? 0);

  // Count all quantities of this product already in the cart,
  // regardless of the selected size or colour.
  const quantityAlreadyInCart = cartItems
    .filter((item) => item.productId === product?._id)
    .reduce((total, item) => total + item.quantity, 0);

  const remainingStock = Math.max(0, availableStock - quantityAlreadyInCart);

  // Increase quantity
  const increaseQuantity = () => {
    if (quantity < remainingStock) {
      setQuantity((previous) => previous + 1);
    }
  };

  // Decrease quantity
  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  // Select size
  const handleSizeSelection = (size) => {
    setSelectedSize(size);
    setQuantity(1);
    setSuccessMessage("");
  };

  // Select colour
  const handleColorSelection = (color) => {
    setSelectedColor(color);
    setQuantity(1);
    setSuccessMessage("");
  };

  // Add product to cart
  const handleAddToCart = () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      alert("Please select a size.");
      return;
    }

    if (product.colors?.length > 0 && !selectedColor) {
      alert("Please select a colour.");
      return;
    }

    if (availableStock <= 0) {
      alert("This product is out of stock.");
      return;
    }

    if (quantity > remainingStock) {
      alert(`Only ${remainingStock} more unit(s) available.`);
      return;
    }

    const sizeToAdd = product.sizes?.length > 0 ? selectedSize : "";
    const colorToAdd = product.colors?.length > 0 ? selectedColor : "";

    const added = addToCart(product, sizeToAdd, colorToAdd, quantity);

    if (!added) {
      window.alert(
        "Sorry, the requested quantity exceeds the available stock.",
      );
      return;
    }

    setSuccessMessage("Product added to cart successfully!");

    setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  // Share product
  const handleShareProduct = async () => {
    const productUrl = window.location.href;

    const shareData = {
      title: product.name,
      text: `Check out ${product.name} at ${formatPrice(product.price)}!`,
      url: productUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        const message = `${shareData.text}\n${productUrl}`;

        window.open(
          `https://wa.me/?text=${encodeURIComponent(message)}`,
          "_blank",
        );
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Unable to share product:", error);
      }
    }
  };

  if (loading) {
    return <p>Loading product details...</p>;
  }

  if (error || !product) {
    return <p>{error || "Product not found."}</p>;
  }

  const productImages = product.images || [];
  const currentImage = productImages[selectedImage]?.url || "/placeholder.png";
  const otherRecentlyViewed = recentlyViewed.filter(
    (item) => item._id !== product._id,
  );

  return (
    <div className="product-details-page">
      {/* Breadcrumb Navigation */}
      <nav className="product-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        <span className="breadcrumb-current">{product.name}</span>
      </nav>

      <div className="product-details-container">
        {/* Product Image Gallery */}
        <div className="product-details-image">
          <button
            type="button"
            className="main-product-image"
            onClick={() => setShowImagePreview(true)}
            aria-label="View product image full screen"
          >
            <img
              src={currentImage}
              alt={productImages[selectedImage]?.altText || product.name}
            />

            <span className="image-zoom-hint">Click to enlarge</span>
          </button>

          {productImages.length > 1 && (
            <div className="product-image-thumbnails">
              {productImages.map((image, index) => (
                <button
                  type="button"
                  key={image.publicId || index}
                  className={
                    selectedImage === index ? "thumbnail active" : "thumbnail"
                  }
                  onClick={() => setSelectedImage(index)}
                >
                  <img
                    src={image.url}
                    alt={image.altText || `${product.name} ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="product-details-info">
          <p className="product-category">{product.category}</p>

          <h1>{product.name}</h1>

          <h2 className="details-price">{formatPrice(product.price)}</h2>

          <p className="details-description">{product.description}</p>

          {/* Circular Size Selection */}
          {product.sizes?.length > 0 && (
            <div className="selection-group">
              <label>Select Size</label>

              <div className="size-options">
                {product.sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={`size-option ${
                      selectedSize === size ? "selected" : ""
                    }`}
                    onClick={() => handleSizeSelection(size)}
                    aria-pressed={selectedSize === size}
                    aria-label={`Select size ${size}`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {selectedSize && (
                <p className="selected-option-text">
                  Selected size: <strong>{selectedSize}</strong>
                </p>
              )}
            </div>
          )}

          {/* Circular Colour Selection */}
          {product.colors?.length > 0 && (
            <div className="selection-group">
              <label>Select Colour</label>

              <div className="color-options">
                {product.colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={`color-option ${
                      selectedColor === color ? "selected" : ""
                    }`}
                    onClick={() => handleColorSelection(color)}
                    aria-pressed={selectedColor === color}
                    aria-label={`Select colour ${color}`}
                    title={color}
                  >
                    <span
                      className="color-swatch"
                      style={{ backgroundColor: color }}
                    >
                      {selectedColor === color && (
                        <span className="color-checkmark">✓</span>
                      )}
                    </span>

                    <span className="color-name">{color}</span>
                  </button>
                ))}
              </div>

              {selectedColor && (
                <p className="selected-option-text">
                  Selected colour: <strong>{selectedColor}</strong>
                </p>
              )}
            </div>
          )}

          {/* Stock Availability */}
          <div className="stock-message">
            {optionsSelected && availableStock > 0 ? (
              <p className="in-stock">
                {remainingStock > 0
                  ? `${remainingStock} unit(s) available`
                  : "No additional units available"}
              </p>
            ) : optionsSelected ? (
              <p className="out-of-stock">Out of stock</p>
            ) : (
              <p>Please select your product options.</p>
            )}
          </div>

          {/* Quantity Selection */}
          <div className="quantity-group">
            <label>Quantity</label>

            <div className="quantity-controls">
              <button
                type="button"
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
              >
                -
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={increaseQuantity}
                disabled={quantity >= remainingStock}
              >
                +
              </button>
            </div>
          </div>

          {/* Success Message */}
          {successMessage && (
            <p className="success-message">{successMessage}</p>
          )}

          {/* Add to Cart */}
          <button
            type="button"
            className="add-to-cart-button"
            onClick={handleAddToCart}
            disabled={!optionsSelected || remainingStock <= 0}
          >
            Add to Cart
          </button>

          <button
            type="button"
            className="share-product-button"
            onClick={handleShareProduct}
          >
            Share Product
          </button>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="related-products-section">
          <h2>You May Also Like</h2>

          <div className="related-products-grid">
            {relatedProducts.map((item) => (
              <Link
                to={`/products/${item._id}`}
                key={item._id}
                className="related-product-card"
              >
                <img
                  src={item.images?.[0]?.url || "/placeholder.png"}
                  alt={item.name}
                />

                <div className="related-product-info">
                  <h3>{item.name}</h3>
                  <p>{formatPrice(item.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewedError && (
        <p className="store-message" role="status">
          {recentlyViewedError}
        </p>
      )}
      {otherRecentlyViewed.length > 0 && (
        <section className="related-products-section">
          <h2>Recently Viewed Products</h2>

          <div className="related-products-grid">
            {otherRecentlyViewed.map((item) => (
              <Link
                to={`/products/${item._id}`}
                key={item._id}
                className="related-product-card"
              >
                <img
                  src={item.images?.[0]?.url || "/placeholder.png"}
                  alt={item.name}
                />

                <div className="related-product-info">
                  <h3>{item.name}</h3>
                  <p>{formatPrice(item.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Full Screen Image Preview */}
      {showImagePreview && (
        <div
          className="image-preview-overlay"
          onClick={() => setShowImagePreview(false)}
        >
          <button
            type="button"
            className="image-preview-close"
            onClick={() => setShowImagePreview(false)}
            aria-label="Close image preview"
          >
            &times;
          </button>

          {productImages.length > 1 && (
            <button
              type="button"
              className="image-preview-nav previous"
              onClick={(event) => {
                event.stopPropagation();
                previousImage();
              }}
              aria-label="Previous image"
            >
              &#10094;
            </button>
          )}

          <img
            src={currentImage}
            alt={product.name}
            className="image-preview-main"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => {
              window.touchStartX = event.touches[0].clientX;
            }}
            onTouchEnd={(event) => {
              const touchEndX = event.changedTouches[0].clientX;
              const difference = window.touchStartX - touchEndX;

              if (Math.abs(difference) > 50) {
                if (difference > 0) {
                  nextImage();
                } else {
                  previousImage();
                }
              }
            }}
          />

          {productImages.length > 1 && (
            <button
              type="button"
              className="image-preview-nav next"
              onClick={(event) => {
                event.stopPropagation();
                nextImage();
              }}
              aria-label="Next image"
            >
              &#10095;
            </button>
          )}

          {productImages.length > 1 && (
            <div className="image-preview-counter">
              {selectedImage + 1} / {productImages.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductDetails;
