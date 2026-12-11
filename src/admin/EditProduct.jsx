import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "./AddProduct.css";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    shortDescription: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    sizes: "",
    colors: "",
    featured: false,
    status: "active",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch existing product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);

        const product = response.data.data;

        setFormData({
          name: product.name || "",
          shortDescription: product.shortDescription || "",
          description: product.description || "",
          price: product.price ?? "",
          category: product.category || "",
          stock: product.stock ?? "",
          sizes: (product.sizes || []).join(", "),
          colors: (product.colors || []).join(", "),
          featured: product.featured || false,
          status: product.status || "active",
        });

        setExistingImages(product.images || []);
      } catch (err) {
        console.error("Error fetching product:", err);

        setError(
          err.response?.data?.message || "Unable to load product details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Handle normal form changes
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle selecting multiple new images
  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length === 0) return;

    const totalImages =
      existingImages.length + newImages.length + selectedFiles.length;

    if (totalImages > 3) {
      setError("A product can have a maximum of 3 images.");
      event.target.value = "";
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of selectedFiles) {
      if (!validTypes.includes(file.type)) {
        setError("Only JPG, PNG and WEBP images are allowed.");
        event.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must be 5MB or smaller.");
        event.target.value = "";
        return;
      }
    }

    setError("");

    setNewImages((previous) => [...previous, ...selectedFiles]);

    // Allow selecting the same file again after removing it
    event.target.value = "";
  };

  // Remove an existing image
  const removeExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  // Remove a newly selected image
  const removeNewImage = (index) => {
    setNewImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  // Upload one image to Cloudinary
  const uploadProductImage = async (file) => {
    const imageData = new FormData();

    imageData.append("image", file);

    const response = await api.post("/uploads/product-image", imageData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const uploadedImage = response.data.data;

    return {
      url: uploadedImage.url,
      publicId: uploadedImage.publicId,
      altText: formData.name,
    };
  };

  // Submit updated product
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      // Start with images the admin decided to keep
      let updatedImages = [...existingImages];

      // Upload newly selected images
      for (const file of newImages) {
        const uploadedImage = await uploadProductImage(file);

        updatedImages.push(uploadedImage);
      }

      // Final image limit check
      if (updatedImages.length > 3) {
        throw new Error("A product can have a maximum of 3 images.");
      }

      const productData = {
        name: formData.name.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        category: formData.category.trim(),
        stock: Number(formData.stock),

        sizes: formData.sizes
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        colors: formData.colors
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        images: updatedImages,

        featured: formData.featured,
        status: formData.status,
      };

      await api.patch(`/products/${id}`, productData);

      alert("Product updated successfully!");

      navigate("/admin/products");
    } catch (err) {
      console.error("Product update error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admin-form-page">Loading product details...</div>;
  }

  return (
    <div className="admin-form-page">
      <div className="admin-form-header">
        <div>
          <h1>Edit Product</h1>
          <p>Update your product information and images.</p>
        </div>

        <Link to="/admin/products" className="back-btn">
          Back to Products
        </Link>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="admin-product-form">
        {/* Product Name */}
        <div className="form-group">
          <label>Product Name *</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        {/* Short Description */}
        <div className="form-group">
          <label>Short Description</label>

          <input
            type="text"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
          />
        </div>

        {/* Full Description */}
        <div className="form-group">
          <label>Full Description *</label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="5"
            required
          />
        </div>

        {/* Price and Category */}
        <div className="form-row">
          <div className="form-group">
            <label>Price (₦) *</label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label>Category *</label>

            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Existing Images */}
        <div className="form-group">
          <label>Current Product Images</label>

          {existingImages.length > 0 ? (
            <div className="selected-images-list">
              {existingImages.map((image, index) => (
                <div
                  className="selected-image-item"
                  key={image.publicId || index}
                >
                  <img src={image.url} alt={image.altText || formData.name} />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="remove-image-btn"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>No existing product images.</p>
          )}
        </div>

        {/* Add New Images */}
        <div className="form-group">
          <label>Add More Product Images</label>

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={handleImageChange}
            disabled={existingImages.length + newImages.length >= 3}
          />

          <small>
            You can upload up to 3 images in total. JPG, PNG and WEBP are
            supported. Maximum 5MB per image.
          </small>
        </div>

        {/* Newly Selected Images */}
        {newImages.length > 0 && (
          <div className="form-group">
            <label>New Images to Upload</label>

            <div className="selected-images-list">
              {newImages.map((image, index) => (
                <div
                  className="selected-image-item"
                  key={`${image.name}-${index}`}
                >
                  <img src={URL.createObjectURL(image)} alt={image.name} />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="remove-image-btn"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sizes and Colours */}
        <div className="form-row">
          <div className="form-group">
            <label>Available Sizes</label>

            <input
              type="text"
              name="sizes"
              value={formData.sizes}
              onChange={handleChange}
              placeholder="S, M, L, XL"
            />
          </div>

          <div className="form-group">
            <label>Available Colours</label>

            <input
              type="text"
              name="colors"
              value={formData.colors}
              onChange={handleChange}
              placeholder="Black, White, Blue"
            />
          </div>
        </div>

        {/* Stock */}
        <div className="form-group">
          <label>Available Stock *</label>

          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>

        {/* Featured Product */}
        <div className="form-group checkbox-group">
          <input
            type="checkbox"
            name="featured"
            checked={formData.featured}
            onChange={handleChange}
          />

          <label>Feature this product on the homepage</label>
        </div>

        {/* Product Status */}
        <div className="form-group">
          <label>Product Status</label>

          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Submit */}
        <button type="submit" className="submit-product-btn" disabled={saving}>
          {saving ? "Updating Product..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default EditProduct;
