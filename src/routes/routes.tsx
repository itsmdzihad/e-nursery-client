import App from "@/App";
import {
  DashboardRoleRedirect,
  RoleGuard,
} from "@/components/auth/RoleGuard";
import CustomerLayout from "@/components/dashboard/CustomerLayout";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ForgotPassword from "@/pages/Auth/ForgotPassword";
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import Cart from "@/pages/Cart/Cart";
import CheckoutPage from "@/pages/Checkout/CheckoutPage";
import AdminOverviewPage from "@/pages/Dashboard/Admin/AdminOverviewPage";
import AdminCategoriesPage from "@/pages/Dashboard/Admin/Categories/AdminCategoriesPage";
import AdminOrdersPage from "@/pages/Dashboard/Admin/Orders/AdminOrdersPage";
import AdminPaymentsPage from "@/pages/Dashboard/Admin/Payments/AdminPaymentsPage";
import AdminProductsPage from "@/pages/Dashboard/Admin/Products/AdminProductsPage";
import AdminProfilePage from "@/pages/Dashboard/Admin/Profile/AdminProfilePage";
import AdminUsersPage from "@/pages/Dashboard/Admin/Users/AdminUsersPage";
import CustomerAddressesPage from "@/pages/Dashboard/Customer/CustomerAddressesPage";
import CustomerDashboardPage from "@/pages/Dashboard/Customer/CustomerDashboardPage";
import CustomerOrdersPage from "@/pages/Dashboard/Customer/CustomerOrdersPage";
import CustomerPaymentsPage from "@/pages/Dashboard/Customer/CustomerPaymentsPage";
import Home from "@/pages/Home/Home";
import InfoPage from "@/pages/Info/InfoPage";
import PaymentStatusPage from "@/pages/Payment/PaymentStatusPage";
import Product from "@/pages/Product/Product";
import ProductDetails from "@/pages/ProductDetails/ProductDetails";
import TreeFinder from "@/pages/TreeFinder/TreeFinder";
import WishlistPage from "@/pages/Wishlist/WishlistPage";

import { createBrowserRouter } from "react-router-dom";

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
        path: "wishlist",
        element: <WishlistPage />,
      },
      {
        path: "checkout",
        element: <CheckoutPage />,
      },
      {
        path: "payment/success",
        element: <PaymentStatusPage outcome="success" />,
      },
      {
        path: "payment/fail",
        element: <PaymentStatusPage outcome="fail" />,
      },
      {
        path: "payment/cancel",
        element: <PaymentStatusPage outcome="cancel" />,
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
        path: "forgot-password",
        element: <ForgotPassword />,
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
      {
        path: "dashboard/customer",
        element: (
          <RoleGuard allowedRoles={["CUSTOMER"]}>
            <CustomerLayout />
          </RoleGuard>
        ),
        children: [
          {
            index: true,
            element: <CustomerDashboardPage />,
          },
          {
            path: "orders",
            element: <CustomerOrdersPage />,
          },
          {
            path: "addresses",
            element: <CustomerAddressesPage />,
          },
          {
            path: "payments",
            element: <CustomerPaymentsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "/dashboard",
    element: <DashboardRoleRedirect />,
  },
  {
    path: "/dashboard/admin",
    element: (
      <RoleGuard allowedRoles={["ADMIN"]}>
        <DashboardLayout />
      </RoleGuard>
    ),
    children: [
      {
        index: true,
        element: <AdminOverviewPage />,
      },
      {
        path: "categories",
        element: <AdminCategoriesPage />,
      },
      {
        path: "products",
        element: <AdminProductsPage />,
      },
      {
        path: "orders",
        element: <AdminOrdersPage />,
      },
      {
        path: "payments",
        element: <AdminPaymentsPage />,
      },
      {
        path: "users",
        element: <AdminUsersPage />,
      },
      {
        path: "profile",
        element: <AdminProfilePage />,
      },
    ],
  },
]);

export default routes;
