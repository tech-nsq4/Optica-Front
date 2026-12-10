import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import { SHADOW, type Customer } from "../customersData";
import { ordersData } from "@/admin/pages/orders/data/ordersMock";

// ─── Orders Tab ───────────────────────────────────────────────────────────────

export function OrdersTab({ customerName }: { customerName: string }) {
  const navigate = useNavigate();
  const customerOrders = ordersData
    .filter(o => o.customer === customerName)
    .slice(0, 2);

  if (customerOrders.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-10">لا توجد طلبات بعد</p>;
  }

  return (
    <div className="space-y-3">
      {customerOrders.map(order => (
        <div key={order.id}
          className="rounded-2xl bg-white border border-slate-100 p-5 cursor-pointer hover:border-indigo-200 transition"
          style={{ boxShadow: SHADOW }}
          onClick={() => navigate(`/admin/orders/${order.id}`)}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                order.dueType === "past"  ? "bg-rose-50 text-rose-600" :
                order.dueType === "today" ? "bg-amber-50 text-amber-600" :
                "bg-emerald-50 text-emerald-600"
              )}>
                {order.dueLabel}
              </span>
              <span className="text-xs text-slate-400 font-mono">{order.id}</span>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-800">{order.frame.brand} {order.frame.model}</p>
              <p className="text-xs text-slate-500 mt-0.5">{order.lens.model}</p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="text-sm font-bold text-slate-700">
              {order.total.toLocaleString("ar-SA")}.00 ر.س
            </span>
            <span className="text-xs text-slate-400">{order.createdDate}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Invoices Tab ─────────────────────────────────────────────────────────────

export function InvoicesTab({ customer: _customer }: { customer: Customer }) {
  const invoices = [
    { ref: "INV-B1-000226", date: "1 نوفمبر 2026",  amount: 2725    },
    { ref: "INV-B1-000198", date: "15 أبريل 2025",   amount: 1890    },
    { ref: "INV-B1-000175", date: "2 ديسمبر 2024",   amount: 650     },
    { ref: "INV-B1-000154", date: "10 مارس 2024",    amount: 749.50  },
    { ref: "INV-B1-000131", date: "5 يناير 2024",    amount: 200     },
  ];

  return (
    <div className="rounded-2xl bg-white overflow-hidden border border-slate-100" style={{ boxShadow: SHADOW }}>
      <table className="w-full text-right text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            {["رقم الفاتورة","التاريخ","المبلغ","الحالة"].map(h => (
              <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-400">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {invoices.map(inv => (
            <tr key={inv.ref} className="hover:bg-slate-50 transition">
              <td className="px-4 py-3 text-xs font-mono text-indigo-500 cursor-pointer hover:underline">{inv.ref}</td>
              <td className="px-4 py-3 text-xs text-slate-500">{inv.date}</td>
              <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                {((inv.amount ?? 0) / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2 })} ر.س
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">مدفوعة</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Notes Tab ────────────────────────────────────────────────────────────────

export function NotesTab() {
  const [note, setNote] = useState("");
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <textarea value={note} onChange={e => setNote(e.target.value)} rows={6}
        placeholder="أضف ملاحظة على ملف العميل..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white transition resize-none text-right leading-relaxed placeholder:text-slate-300"
      />
      {note.trim() && (
        <div className="flex justify-end mt-3">
          <button className="rounded-xl bg-indigo-700 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95">
            حفظ الملاحظة
          </button>
        </div>
      )}
    </div>
  );
}
