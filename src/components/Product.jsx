import './Product.css';
import { useDispatch, useSelector } from "react-redux";
import { resetForm, setField, setImageMetadata } from "../productSlice.js";
import { useCallback } from 'react';
import { useState } from 'react';
import {
    useGetUploadUrlMutation,
    useCreateProductMutation
} from "../productApi";


export const Product = () => {

    const [fileKey, setFileKey] = useState("");

    const [getUploadUrl, { isLoading: uploading }] = useGetUploadUrlMutation();
    const [createProduct] = useCreateProductMutation();

    const dispatch = useDispatch();

    const form = useSelector((state) => state.product);

    const [localImage, setLocalImage] = useState(null);


    const handleChange = (e) => {
        console.log(e.target.id, e.target.value);
        dispatch(setField({ field: e.target.id, value: e.target.value }));
    }


    const handleFileSelect = (e) => {
        // Prevent default for drag/drop events
        e.preventDefault?.();
        e.stopPropagation?.();

        // Get file(s) from ANY source: click, drop, paste
        let files = null;
        if (e.dataTransfer) files = e.dataTransfer.files;     // Drag/drop
        else if (e.target) files = e.target.files;            // Click input
        else if (e.clipboardData) files = e.clipboardData.files;  // Paste (bonus)

        const file = files?.[0] || null;

        if (!file || !file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        // Validation (reuse in production)
        if (file.size > 5 * 1024 * 1024) {
            alert('Max 5MB');
            return;
        }

        // Your existing pattern: Redux strings + local File
        dispatch(setImageMetadata({
            imageUrl: file.name,      // "img.jpg" → /api/products/create
            preview: URL.createObjectURL(file)
        }));
        setLocalImage(file);
    }

    // const handleUploadImage = async () => {
    //     if (!localImage) return alert("Choose file first");

    //     try {
    //         // 🔹 Step 1: Ask backend for upload URL
    //         const { data } = await getUploadUrl({
    //             filename: localImage.name,
    //             contentType: localImage.type
    //         }).unwrap();

    //         const { fileKey, uploadUrl } = data;

    //         // 🔹 Step 2: Upload file to S3 directly
    //         const res = await fetch(uploadUrl, {
    //             method: "PUT",
    //             body: localImage,
    //             headers: {
    //                 "Content-Type": localImage.type,
    //             },
    //         });

    //         if (!res.ok) throw new Error("Upload failed");

    //         // 🔹 Step 3: Save fileKey (VERY IMPORTANT)
    //         setFileKey(fileKey);

    //         alert("✅ Image uploaded successfully!");
    //     } catch (err) {
    //         console.error(err);
    //         alert("❌ Upload failed");
    //     }
    // };


    const handleUploadImage = async () => {
        if (!localImage) {
            alert("Choose file first");
            return;
        }

        try {
            console.log("Step 1: Requesting upload URL...");

            // 🔹 GET call → query params only (NO body)
            const result = await getUploadUrl({
                filename: localImage.name,
                contentType: localImage.type,
            }).unwrap();

            console.log("Step 2: Backend response:", result);

            const { fileKey, uploadUrl } = result;

            if (!uploadUrl) {
                throw new Error("Upload URL not received");
            }

            console.log("Step 3: Uploading to S3...");

            // 🔹 Upload file to S3
            const res = await fetch(uploadUrl, {
                method: "PUT",
                body: localImage,
                headers: {
                    "Content-Type": localImage.type, // MUST match backend
                },
            });

            if (!res.ok) {
                const errorText = await res.text();
                console.error("❌ S3 Error:", res.status, errorText);
                throw new Error(`S3 Upload failed: ${res.status}`);
            }

            console.log("Step 4: Upload success");

            setFileKey(fileKey);

            alert("✅ Image uploaded successfully!");

        } catch (err) {
            console.error("❌ Upload Exception:", err);
            alert(err.message || "Upload failed");
        }
    };

    const handleCancel = useCallback(() => {
        dispatch(resetForm());
        // Optional: Reset local state too
    }, [dispatch]);


    const handleCreateProduct = async () => {
        if (!fileKey) return alert("Upload image first");
        if (!form.name || !form.price) return alert("Fill required fields");

        try {
            await createProduct({
                name: form.name,
                description: form.description,
                price: Number(form.price),
                originalPrice: Number(form.originalPrice || form.price),
                imageUrl: fileKey,
            }).unwrap();

            alert("🎉 Product created!");

            dispatch(resetForm());
            setLocalImage(null);
            setFileKey("");
        } catch (err) {
            console.error(err);
            alert("❌ Failed to create product");
        }
    };

    return (
        <div className="product-page">

            <h3>Create Product</h3>

            <form>

                <section className="product-info">
                    <label htmlFor="product-name">Product Name</label>
                    <input type="text" id="name" placeholder="Product Name" value={form.name} onChange={handleChange} />

                    <label htmlFor="product-description">Product Description</label>
                    <input type="text" id="description" placeholder="Product Description" value={form.description} onChange={handleChange} />
                </section>

                <section className="product-pricing">
                    <label htmlFor="product-price">Product Price</label>
                    <input type="number" id="price" placeholder="Product Price" value={form.price} onChange={handleChange} />

                    <label htmlFor="original-price" placeholder="Original Price">Original Price</label>
                    <input type="number" id="originalPrice" placeholder="Original Price" value={form.originalPrice} onChange={handleChange} />
                </section>


                <section className="product-image">
                    <label htmlFor="product-image">Product Image</label>

                    <input
                        type="file"
                        id="product-image"
                        accept="image/*" onChange={handleFileSelect}
                    />

                    <button
                        type="button"
                        onClick={handleUploadImage}
                        disabled={!localImage || uploading}
                    >
                        {uploading ? "⏳ Uploading..." : "📤 Upload Image"}
                    </button>

                    {fileKey && <p>✅ File ready: {fileKey}</p>}

                    {/* Optional preview */}
                    <div className="image-preview">
                        <img
                            src={form.imagePreview || "https://via.placeholder.com/150"}
                            alt="Preview"
                        />
                    </div>
                </section>

                <div className="product-actions">
                    <button type="button" onClick={handleCancel}>Cancel</button>
                    <button type="button" onClick={handleCreateProduct}>
                        🚀 Create Product
                    </button>
                </div>
            </form>

        </div>
    )
}