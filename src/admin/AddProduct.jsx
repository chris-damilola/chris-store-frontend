import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AddProduct.css";

function AddProduct() {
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

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle multiple image selection
  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");

    if (selectedFiles.length > 3) {
      setError("You can upload a maximum of 3 product images.");
      setImages([]);
      event.target.value = "";
      return;
    }

    const invalidImage = selectedFiles.find(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );

    if (invalidImage) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      setImages([]);
      event.target.value = "";
      return;
    }

    const oversizedImage = selectedFiles.find(
      (file) => file.size > 5 * 1024 * 1024,
    );

    if (oversizedImage) {
      setError("Each image must be smaller than 5MB.");
      setImages([]);
      event.target.value = "";
      return;
    }

    setImages(selectedFiles);
  };

  // Remove a selected image before uploading
  const removeImage = (index) => {
    setImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      let uploadedImages = [];

      // Upload each selected image to Cloudinary
      for (const image of images) {
        const imageData = new FormData();

        imageData.append("image", image);

        const uploadResponse = await api.post(
          "/uploads/product-image",
          imageData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        const uploadedImage = uploadResponse.data.data;

        uploadedImages.push({
          url: uploadedImage.url,
          publicId: uploadedImage.publicId,
          altText: formData.name.trim(),
        });
      }

      // Prepare product information
      const productData = {
        name: formData.name.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        category: formData.category.trim(),
        stock: Number(formData.stock || 0),

        sizes: formData.sizes
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        colors: formData.colors
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        images: uploadedImages,
        featured: formData.featured,
        status: formData.status,
      };

      // Create product in MongoDB
      await api.post("/products", productData);

      alert("Product created successfully!");

      navigate("/admin/products");
    } catch (err) {
      console.error("Product creation error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create product. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-form-page">
      <div className="admin-form-header">
        <div>
          <h1>Add New Product</h1>
          <p>Add a new product to your store.</p>
        </div>

        <Link to="/admin/products" className="back-btn">
          Back to Products
        </Link>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="admin-product-form">
        <div className="form-group">
          <label>Product Name *</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter product name"
            required
            minLength={2}
            maxLength={100}
          />
        </div>

        <div className="form-group">
          <label>Short Description</label>

          <input
            type="text"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            placeholder="A brief description"
          />
        </div>

        <div className="form-group">
          <label>Full Description *</label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your product"
            rows="5"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Price (₦) *</label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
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
              placeholder="e.g. Clothing"
              required
            />
          </div>
        </div>

        {/* Multiple Product Images */}
        <div className="form-group">
          <label>Product Images (Maximum 4)</label>

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={handleImageChange}
          />

          <small>
            Select up to 4 images. Accepted formats: JPG, PNG and WEBP. Maximum
            size: 5MB per image.
          </small>

          {images.length > 0 && (
            <div className="selected-images-list">
              <h4>Selected Images ({images.length}/4)</h4>

              {images.map((image, index) => (
                <div
                  className="selected-image-item"
                  key={`${image.name}-${index}`}
                >
                  <span>{image.name}</span>

                  <button type="button" onClick={() => removeImage(index)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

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

            <small>Separate sizes with commas.</small>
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

            <small>Separate colours with commas.</small>
          </div>
        </div>

        <div className="form-group">
          <label>Total Stock *</label>

          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            placeholder="Enter available quantity"
            min="0"
            step="1"
            required
          />
        </div>

        <div className="form-group checkbox-group">
          <input
            type="checkbox"
            name="featured"
            checked={formData.featured}
            onChange={handleChange}
          />

          <label>Feature this product on the homepage</label>
        </div>

        <div className="form-group">
          <label>Product Status</label>

          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button type="submit" className="submit-product-btn" disabled={loading}>
          {loading
            ? "Uploading Images & Creating Product..."
            : "Create Product"}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;
