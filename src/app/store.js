import { configureStore } from "@reduxjs/toolkit";
import productReducer from "../productSlice.js";
import { productApi } from "../productApi.js";

export const store = configureStore({
  reducer: {
    product: productReducer,
    [productApi.reducerPath]: productApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(productApi.middleware),
});