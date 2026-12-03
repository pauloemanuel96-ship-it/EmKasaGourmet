import { SiteOrders } from "@/components/admin/pedidos/site-orders";
import { OrdersBoard } from "@/components/admin/screens";
import { AdminPage } from "@/components/admin/page-shell";

export default function Page() {
  return (
    <AdminPage roles={["owner", "admin"]}>
      <div className="flex flex-col gap-12">
        <SiteOrders />
        <details className="border-sand-200 rounded-(--radius-media) border p-4">
          <summary className="cursor-pointer font-medium">
            Quadro de demonstração (pedidos fictícios)
          </summary>
          <div className="mt-4">
            <OrdersBoard />
          </div>
        </details>
      </div>
    </AdminPage>
  );
}
