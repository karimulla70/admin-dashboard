import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const productApi = createApi({
  reducerPath: "productApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:8081/api/",
  }),
  tagTypes: ['Product'],
  endpoints: (builder) => ({

    // 🔹 Get upload URL
 getUploadUrl: builder.mutation({
  query: ({ filename, contentType }) => ({
    url: `files/upload-url?filename=${encodeURIComponent(filename)}&contentType=${encodeURIComponent(contentType)}`,
    method: "GET",
  }),
}),

    createProduct: builder.mutation({  // Remove type generics
      query: (body) => ({
        url: 'products/create',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Product'],
    }),

    // 🔹 Get products
    getProducts: builder.query({
      query: () => "products",
      providesTags: ['Product']
    }),
  }),
});

export const {
  useGetUploadUrlMutation, useCreateProductMutation, useGetProductsQuery,
} = productApi;