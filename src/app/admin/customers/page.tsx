import { prisma } from "@/lib/prisma";
import { CustomerRow } from "@/components/admin/CustomerRow";
import { formatDate, formatPrice } from "@/lib/utils";

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: {
      orders: true,
      _count: { select: { projects: true, orders: true } },
    },
  });

  return (
    <div className="p-6 md:p-10">
      <p className="eyebrow">Quản lý khách hàng</p>
      <h1 className="mt-3 text-xl md:text-2xl">Khách hàng ({customers.length})</h1>

      <div className="mt-8 overflow-x-auto border border-line bg-white rounded-md">
        <table className="w-full min-w-[820px] text-left">
          <thead>
            <tr className="border-b border-line bg-soft">
              {["Khách hàng", "Liên hệ", "Bộ lịch", "Đơn hàng", "Đã chi", "Tham gia", "Trạng thái"].map((header) => (
                <th key={header} className="px-4 py-3 spec text-muted">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => {
              const spent = customer.orders
                .filter((order) => order.paymentStatus === "PAID")
                .reduce((sum, order) => sum + order.total, 0);

              return (
                <tr key={customer.id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={customer.avatarUrl ?? ""}
                        alt={customer.name}
                        className="h-9 w-9 rounded-full border border-line bg-soft"
                      />
                      <span className="text-sm font-semibold">{customer.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="block">{customer.email}</span>
                    <span className="spec text-muted">{customer.phone || "chưa có số"}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm">{customer._count.projects}</td>
                  <td className="px-4 py-3 font-mono text-sm">{customer._count.orders}</td>
                  <td className="px-4 py-3 tabular-nums text-sm">{formatPrice(spent)}</td>
                  <td className="px-4 py-3 spec text-muted">{formatDate(customer.createdAt)}</td>
                  <td className="px-4 py-3">
                    <CustomerRow id={customer.id} isBlocked={customer.isBlocked} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
