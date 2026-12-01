import App from "@/App";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import Cart from "@/pages/Cart/Cart";
import AdminOverviewPage from "@/pages/Dashboard/Admin/AdminOverviewPage";
import AdminStagePage from "@/pages/Dashboard/Admin/AdminStagePage";
import AdminCategoriesPage from "@/pages/Dashboard/Admin/Categories/AdminCategoriesPage";
import AdminProductsPage from "@/pages/Dashboard/Admin/Products/AdminProductsPage";
import CustomerDashboardPage from "@/pages/Dashboard/Customer/CustomerDashboardPage";
import Home from "@/pages/Home/Home";
import InfoPage from "@/pages/Info/InfoPage";
import Product from "@/pages/Product/Product";
import ProductDetails from "@/pages/ProductDetails/ProductDetails";
import TreeFinder from "@/pages/TreeFinder/TreeFinder";

import { createBrowserRouter, Navigate } from "react-router-dom";

const routes = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "products",
        element: <Product />,
      },
      {
        path: "tree-finder",
        element: <TreeFinder />,
      },
      {
        path: "products/:id",
        element: <ProductDetails />,
      },
      {
        path: "shopping-cart",
        element: <Cart />,
      },
      {
        path: "about",
        element: (
          <InfoPage
            title="About Us"
            intro="A family-run nursery business built around helpful advice, careful sourcing, and trees that become part of your story."
            variant="about"
          />
        ),
      },
      {
        path: "advice-guides",
        element: (
          <InfoPage
            title="Our Latest News & Advice"
            intro="Useful tips, seasonal guides, and expert advice to help you choose, plant, and care for your trees."
            variant="advice"
          />
        ),
      },
      {
        path: "wholesale",
        element: (
          <InfoPage
            title="Wholesale Orders & Trade Accounts"
            intro="Buy wholesale trees and shrubs or apply for a trade account today."
            variant="wholesale"
          />
        ),
      },
      {
        path: "contact",
        element: (
          <InfoPage
            title="Contact Us"
            intro="Tell us what you need and our nursery team will help you choose the right plants."
            variant="contact"
          />
        ),
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },
      {
        path: "hedging",
        element: (
          <InfoPage
            title="Hedging"
            intro="Browse structured hedging plants for privacy, boundaries, shelter, and wildlife-friendly gardens."
          />
        ),
      },
      {
        path: "sale",
        element: (
          <InfoPage
            title="Sale"
            intro="Discover seasonal nursery offers and limited-time planting deals."
          />
        ),
      },
      {
        path: "accessories",
        element: (
          <InfoPage
            title="Accessories"
            intro="Find the essentials for planting, feeding, protecting, and caring for your trees."
          />
        ),
      },
      {
        path: "gifting-and-memorials",
        element: (
          <InfoPage
            title="Gifting and Memorials"
            intro="Meaningful living gifts for birthdays, anniversaries, memorials, and special moments."
          />
        ),
      },
      {
        path: "gift-vouchers",
        element: (
          <InfoPage
            title="Gift Vouchers"
            intro="Give someone the freedom to choose the tree, shrub, or garden gift they love most."
          />
        ),
      },
    ],
  },
  {
    path: "/dashboard",
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard/admin/categories" replace />,
      },
      {
        path: "admin",
        element: <AdminOverviewPage />,
      },
      {
        path: "admin/categories",
        element: <AdminCategoriesPage />,
      },
      {
        path: "admin/products",
        element: <AdminProductsPage />,
      },
      {
        path: "admin/orders",
        element: (
          <AdminStagePage
            title="Order Management"
            description="Review customer orders, track fulfillment status, and manage payment status."
            endpoints={[
              "GET /orders",
              "GET /orders/status/DELIVERED",
              "GET /orders/admin/summary",
              "PATCH /orders/{orderId}/status",
              "PATCH /orders/{orderId}/payment-status",
            ]}
          />
        ),
      },
      {
        path: "admin/payments",
        element: (
          <AdminStagePage
            title="Payments & Refunds"
            description="Monitor nursery transactions, update payment statuses, and process refunds."
            endpoints={[
              "GET /api/v1/payments",
              "PATCH /api/v1/payments/{paymentId}/status",
              "POST /api/v1/payments/{paymentId}/refund",
              "GET /api/v1/payments/{paymentId}/refund",
            ]}
          />
        ),
      },
      {
        path: "admin/users",
        element: (
          <AdminStagePage
            title="User Management"
            description="Manage customer and admin accounts, role assignments, and verification status."
            endpoints={[
              "GET /users/",
              "GET /users/email",
              "GET /users/{userId}",
              "PATCH /users/{userId}",
              "PATCH /users/{userId}/role",
              "PATCH /users/{userId}/verification",
              "DELETE /users/{userId}",
            ]}
          />
        ),
      },
      {
        path: "customer",
        element: <CustomerDashboardPage />,
      },
    ],
  },
]);

export default routes;
