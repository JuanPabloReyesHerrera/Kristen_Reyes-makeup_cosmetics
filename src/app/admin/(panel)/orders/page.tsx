import { OrdersPage } from "@/features/admin";
import { getStoreSettings } from "@/features/settings";

export default async function AdminOrdersRoute() {
  const settings = await getStoreSettings().catch(() => null);
  return <OrdersPage storeWhatsapp={settings?.orderWhatsapp ?? ""} />;
}
