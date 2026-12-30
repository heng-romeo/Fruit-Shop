
import { useEffect, useState } from "react";
import { Upload, Image, X, CheckCircle } from "lucide-react";
import "./AdminUpload.css";

const API_URL = "http://localhost:5001";

function AdminUpload() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch products from Neon Database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load products.");
        }

        setProducts(data.products || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setFetching(false);
      }
    };

    fetchProducts();
  }, []);

  // Select image
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5MB.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setMessage("");
    setSuccess(false);
  };

  // Upload image and update database
  const handleUpload = async () => {
    if (!productId) {
      setMessage("Please select a product.");
      return;
    }

    if (!file) {
      setMessage("Please select an image first.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setSuccess(false);

      // Step 1: Upload image to Cloudinary
      const formData = new FormData();
      formData.append("image", file);

      const uploadResponse = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadData.message || "Cloudinary upload failed.");
      }

      // Step 2: Save image URL to Neon Database
      const updateResponse = await fetch(
        `${API_URL}/api/products/${productId}/image`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_url: uploadData.image_url,
          }),
        }
      );

      const updateData = await updateResponse.json();

      if (!updateResponse.ok) {
        throw new Error(updateData.message || "Database update failed.");
      }

      // Update local product list
      setProducts((current) =>
        current.map((product) =>
          String(product.id) === String(productId)
            ? { ...product, image_url: uploadData.image_url }
            : product
        )
      );

      setMessage(`Success! ${updateData.product.name} image updated.`);
      setSuccess(true);

      setFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Remove selected image
  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setMessage("");
    setSuccess(false);
  };

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div className="admin-upload-page">
      <div className="admin-upload-card">
        <h1>Upload Product Image</h1>
        <p>Upload and save product images to FRUITZ.</p>

        <label className="admin-product-label">
          Select Product
        </label>

        <select
          className="admin-product-select"
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value);
            setMessage("");
            setSuccess(false);
          }}
          disabled={fetching || loading}
        >
          <option value="">
            {fetching ? "Loading products..." : "Choose a product"}
          </option>

          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} - ${Number(product.price).toFixed(2)}
            </option>
          ))}
        </select>

        <label className="upload-area">
          {preview ? (
            <img src={preview} alt="Product preview" />
          ) : (
            <>
              <Image size={45} />
              <span>Choose an image</span>
              <small>PNG, JPG or WEBP (Max 5MB)</small>
            </>
          )}

          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            hidden
            disabled={loading}
          />
        </label>

        {file && (
          <button
            type="button"
            className="remove-image"
            onClick={removeImage}
            disabled={loading}
          >
            <X size={16} /> Remove Image
          </button>
        )}

        <button
          type="button"
          className="upload-submit"
          onClick={handleUpload}
          disabled={!file || !productId || loading || fetching}
        >
          {success ? <CheckCircle size={18} /> : <Upload size={18} />}
          {loading ? "Uploading..." : "Upload & Save Product"}
        </button>

        {message && (
          <p className={`upload-message ${success ? "success" : ""}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default AdminUpload;
