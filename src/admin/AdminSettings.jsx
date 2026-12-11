import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminSettings.css";

function AdminSettings() {
  const [formData, setFormData] = useState({
    businessName: "",
    description: "",
    email: "",
    phone: "",
    whatsappNumber: "",
    address: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    currency: "NGN",
  });

  const [logo, setLogo] = useState(null);
  const [currentLogo, setCurrentLogo] = useState("");
  const [businessExists, setBusinessExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch existing business information
  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const response = await api.get("/business");

        const business = response.data.data;

        setBusinessExists(true);

        setFormData({
          businessName: business.businessName || "",
          description: business.description || "",
          email: business.email || "",
          phone: business.phone || "",
          whatsappNumber: business.whatsappNumber || "",
          address: business.address || "",
          instagram: business.socialLinks?.instagram || "",
          facebook: business.socialLinks?.facebook || "",
          tiktok: business.socialLinks?.tiktok || "",
          currency: business.currency || "NGN",
        });

        setCurrentLogo(business.logo?.url || "");
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.message ||
              "Unable to load business information.",
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBusiness();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleLogoChange = (event) => {
    setLogo(event.target.files[0] || null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const businessData = {
        businessName: formData.businessName.trim(),
        description: formData.description.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        whatsappNumber: formData.whatsappNumber.trim(),
        address: formData.address.trim(),
        currency: "NGN",
        socialLinks: {
          instagram: formData.instagram.trim(),
          facebook: formData.facebook.trim(),
          tiktok: formData.tiktok.trim(),
        },
      };

      // Create or update business information
      if (businessExists) {
        await api.patch("/business", businessData);
      } else {
        await api.post("/business", businessData);
        setBusinessExists(true);
      }

      // Upload logo after business information has been saved
      if (logo) {
        const logoData = new FormData();

        logoData.append("image", logo);

        const uploadResponse = await api.post(
          "/uploads/business-logo",
          logoData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        setCurrentLogo(uploadResponse.data.data.logo.url);

        setLogo(null);
      }

      setSuccess("Business settings saved successfully!");
    } catch (err) {
      console.error("Business settings error:", err);

      setError(
        err.response?.data?.message || "Unable to save business settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-settings-loading">Loading business settings...</div>
    );
  }

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-header">
        <div>
          <h1>Business Settings</h1>
          <p>Manage your store information and contact details.</p>
        </div>
      </div>

      {error && <div className="settings-message settings-error">{error}</div>}

      {success && (
        <div className="settings-message settings-success">{success}</div>
      )}

      <form className="admin-settings-form" onSubmit={handleSubmit}>
        <section className="settings-section">
          <h2>Business Information</h2>

          <div className="settings-group">
            <label>Business Name *</label>

            <input
              type="text"
              name="businessName"
              value={formData.businessName}
              onChange={handleChange}
              placeholder="Enter your business name"
              required
              maxLength={100}
            />
          </div>

          <div className="settings-group">
            <label>Business Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your business"
              rows="5"
              maxLength={1000}
            />
          </div>

          <div className="settings-group">
            <label>Business Logo</label>

            {currentLogo && (
              <div className="current-business-logo">
                <img src={currentLogo} alt="Business logo" />
              </div>
            )}

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleLogoChange}
            />

            {logo && <small>Selected: {logo.name}</small>}
          </div>
        </section>

        <section className="settings-section">
          <h2>Contact Information</h2>

          <div className="settings-group">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="business@example.com"
            />
          </div>

          <div className="settings-group">
            <label>Phone Number</label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+234..."
            />
          </div>

          <div className="settings-group">
            <label>WhatsApp Number</label>

            <input
              type="tel"
              name="whatsappNumber"
              value={formData.whatsappNumber}
              onChange={handleChange}
              placeholder="+234..."
            />
          </div>

          <div className="settings-group">
            <label>Business Address</label>

            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your business address"
              rows="3"
            />
          </div>
        </section>

        <section className="settings-section">
          <h2>Social Media Links</h2>

          <div className="settings-group">
            <label>Instagram</label>

            <input
              type="url"
              name="instagram"
              value={formData.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/yourbusiness"
            />
          </div>

          <div className="settings-group">
            <label>Facebook</label>

            <input
              type="url"
              name="facebook"
              value={formData.facebook}
              onChange={handleChange}
              placeholder="https://facebook.com/yourbusiness"
            />
          </div>

          <div className="settings-group">
            <label>TikTok</label>

            <input
              type="url"
              name="tiktok"
              value={formData.tiktok}
              onChange={handleChange}
              placeholder="https://tiktok.com/@yourbusiness"
            />
          </div>
        </section>

        <section className="settings-section">
          <h2>Store Currency</h2>

          <div className="settings-group">
            <label>Currency</label>

            <select name="currency" value={formData.currency} disabled>
              <option value="NGN">Nigerian Naira (₦)</option>
            </select>

            <small>Your backend currently supports NGN only.</small>
          </div>
        </section>

        <button type="submit" className="save-settings-btn" disabled={saving}>
          {saving ? "Saving Settings..." : "Save Business Settings"}
        </button>
      </form>
    </div>
  );
}

export default AdminSettings;
