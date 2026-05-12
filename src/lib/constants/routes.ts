export const ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  products: "/products",
  collections: "/collections",
  boutiques: "/boutiques",
  users: "/users",
  appointments: "/appointments",
  productDetails: (id: string) => `/products/${id}`,
  newProduct: "/products/new",
};
