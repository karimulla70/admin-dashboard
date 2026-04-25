import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  name: "",
  description: "",
  price: 0,
  originalPrice: 0,
  imageUrl: "",     // ✅ String: "image-123.jpg" (fileKey from backend)
  imagePreview: "", // ✅ String: blob:http:// URL
};

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    setField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    setImageMetadata: (state, action) => {  // Renamed: metadata only
      // Cleanup preview URL
      if (state.imagePreview) {
        URL.revokeObjectURL(state.imagePreview);
      }
      state.imageUrl = action.payload.imageUrl || '';     // fileKey string
      state.imagePreview = action.payload.preview || '';  // URL string
    },
    resetForm: (state) => {
      if (state.imagePreview) {
        URL.revokeObjectURL(state.imagePreview);
      }
      return initialState;
    },
  },
});

export const { setField, setImageMetadata, resetForm } = productSlice.actions;
export default productSlice.reducer;