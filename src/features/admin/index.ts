// API pública de admin.
export { DashboardPage } from "./dashboard/components/dashboard-page";
export { ProductsPage } from "./products/components/products-page";
export { OrdersPage } from "./orders/components/orders-page";
export { SalesPage } from "./sales/components/sales-page";
export { CategoriesPage } from "./categories/components/categories-page";
export { SettingsPage } from "./settings/settings-page";
export { PoliciesPage } from "./policies/policies-page";
export { AdminShell } from "./components/admin-shell";
export { LoginForm } from "./auth/components/login-form";
export { isAdminAuthRequired } from "@/shared/supabase/admin-access";
