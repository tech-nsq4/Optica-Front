import { useState } from "react";
import { X, AlertTriangle, Check, ChevronLeft, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  useUpdateSubscriberStatus,
  useDeleteSubscriber,
  useImpersonate,
  useChangePlan,
} from "@/super-admin/hooks/useSubscribers";
import { useNavigate } from "react-router-dom";
import { usePlans } from "@/super-admin/hooks/usePlans";
import { useAppStore } from "@/shared/store/useAppStore";
import type { SubscriberUser } from "@/admin/services/auth.service";
// SubscriberUser imported above is used in LoginModal to build setAdminAuth payload

// ─── Base Modal ───────────────────────────────────────────────────────────────

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl"
        dir="rtl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-800">{title}</h3>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-700 mb-4">
      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  );
}

// ─── Login / Impersonate Modal ────────────────────────────────────────────────

export function LoginModal({
  subscriberId,
  onClose,
}: {
  subscriberId: number;
  onClose: () => void;
}) {
  const navigate     = useNavigate();
  const setAdminAuth = useAppStore((s) => s.setAdminAuth);
  const impersonate  = useImpersonate();

  const [reason, setReason] = useState("");
  const [mode,   setMode]   = useState<"read" | "full">("read");
  const [error,  setError]  = useState("");

  function handleLogin() {
    setError("");
    if (!reason.trim()) return setError("يجب كتابة سبب الدخول");
    impersonate.mutate(
      { id: subscriberId, mode },
      {
        onSuccess: (data) => {
          const { token, user, subscriber } = data.data;
          // Build a SubscriberUser from the impersonate response fields
          const subscriberUser: SubscriberUser = {
            id:                   user.id,
            name:                 user.name,
            phone:                user.phone,
            email:                user.email,
            title:                user.title,
            employee_no:          user.employee_no,
            all_branches:         user.all_branches,
            default_branch_id:    user.default_branch_id,
            must_change_password: user.must_change_password,
            is_active:            user.is_active,
            last_login_at:        user.last_login_at,
            created_at:           user.created_at,
            updated_at:           user.updated_at,
            subscriber: {
              id:     subscriber.id,
              name:   subscriber.name,
              slug:   subscriber.slug,
              status: "active",
            },
          };
          setAdminAuth(token, subscriberUser);
          onClose();
          navigate("/dashboard");
        },
        onError: (err) =>
          setError(err instanceof Error ? err.message : "حدث خطأ"),
      }
    );
  }

  return (
    <Modal title="الدخول لحساب المحل للدعم" onClose={onClose}>
      <Alert>
        سيظهر للمحل شريط «فريق الدعم داخل حسابك»، وكل إجراء يُسجَّل باسمك.
      </Alert>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">
            السبب <span className="text-red-400">*</span>
          </label>
          <input
            dir="rtl"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="مثال: تذكرة #2219 ربط زاتكا"
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">الصلاحية</label>
          <div className="grid grid-cols-2 gap-2">
            {(["read", "full"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm font-medium transition cursor-pointer",
                  mode === m
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                {m === "read" ? "قراءة فقط" : "تعديل كامل"}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          إلغاء
        </button>
        <button
          onClick={handleLogin}
          disabled={impersonate.isPending}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70"
        >
          {impersonate.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جارٍ الدخول...
            </>
          ) : (
            "دخول"
          )}
        </button>
      </div>
    </Modal>
  );
}

// ─── Change Plan Modal ────────────────────────────────────────────────────────

export function ChangePlanModal({
  subscriberId,
  currentPlanId,
  onClose,
}: {
  subscriberId: number;
  currentPlanId: number;
  onClose: () => void;
}) {
  const { data: plansData } = usePlans();
  const plans               = plansData?.data.plans ?? [];
  const changePlan          = useChangePlan();

  const [planId,       setPlanId]       = useState(String(currentPlanId));
  const [branchCount,  setBranchCount]  = useState("1");
  const [effective,    setEffective]    = useState<"now" | "next_cycle">("now");
  const [error,        setError]        = useState("");

  function handleSave() {
    setError("");
    if (!planId) return setError("يجب اختيار الباقة");
    changePlan.mutate(
      {
        id:          subscriberId,
        plan_id:     Number(planId),
        branch_count: branchCount ? Number(branchCount) : undefined,
        effective,
      },
      {
        onSuccess: onClose,
        onError: (err) =>
          setError(err instanceof Error ? err.message : "حدث خطأ"),
      }
    );
  }

  return (
    <Modal title="تغيير الباقة" onClose={onClose}>
      <div className="space-y-3">
        {/* Plan selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">
            الباقة الجديدة <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <select
              dir="rtl"
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition cursor-pointer"
            >
              <option value="">اختر الباقة</option>
              {plans.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name_ar} · {(p.price / 100).toLocaleString("en-US")} ر.س
                </option>
              ))}
            </select>
            <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 -rotate-90 text-slate-400" />
          </div>
        </div>

        {/* Branch count */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">
            عدد الفروع
          </label>
          <input
            dir="ltr"
            type="number"
            min={1}
            value={branchCount}
            onChange={(e) => setBranchCount(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition"
          />
        </div>

        {/* Effective timing */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">يسري</label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "now",        label: "فوراً (تناسب)" },
                { id: "next_cycle", label: "الدورة القادمة" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEffective(opt.id)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm font-medium transition cursor-pointer",
                  effective === opt.id
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          إلغاء
        </button>
        <button
          onClick={handleSave}
          disabled={changePlan.isPending}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70"
        >
          {changePlan.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جارٍ الحفظ...
            </>
          ) : (
            "تأكيد"
          )}
        </button>
      </div>
    </Modal>
  );
}

// ─── Suspend Modal ────────────────────────────────────────────────────────────

export function SuspendModal({
  id,
  name,
  onClose,
}: {
  id: number;
  name: string;
  onClose: () => void;
}) {
  const navigate          = useNavigate();
  const updateStatus      = useUpdateSubscriberStatus();
  const [reason, setReason] = useState("non_payment");
  const [notify, setNotify] = useState(true);

  const reasonOptions = [
    { value: "non_payment",      label: "عدم السداد" },
    { value: "contract_ended",   label: "انتهاء العقد" },
    { value: "client_request",   label: "طلب العميل" },
    { value: "policy_violation", label: "مخالفة السياسة" },
  ];

  function handleSuspend() {
    updateStatus.mutate(
      { id, status: "suspended", reason },
      {
        onSuccess: () => {
          onClose();
          navigate("/stores");
        },
      }
    );
  }

  return (
    <Modal title={`إيقاف حساب ${name}`} onClose={onClose}>
      <Alert>
        يصبح الحساب للقراءة فقط: لا بيع ولا فواتير جديدة. يبقى بإمكانهم رؤية
        وتصدير بياناتهم.
      </Alert>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">
            السبب <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <select
              dir="rtl"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition cursor-pointer"
            >
              {reasonOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 -rotate-90 text-slate-400" />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setNotify((v) => !v)}
          className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
        >
          <span
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded border-2 transition",
              notify ? "border-indigo-500 bg-indigo-500" : "border-slate-300"
            )}
          >
            {notify && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
          </span>
          إبلاغ المالك برسالة نصية وبريد
        </button>
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          تراجع
        </button>
        <button
          onClick={handleSuspend}
          disabled={updateStatus.isPending}
          className="flex items-center gap-2 rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white hover:bg-red-600 transition cursor-pointer disabled:opacity-70"
        >
          {updateStatus.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جارٍ الإيقاف...
            </>
          ) : (
            "إيقاف"
          )}
        </button>
      </div>
    </Modal>
  );
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────

export function DeleteStoreModal({
  id,
  name,
  onClose,
}: {
  id: number;
  name: string;
  onClose: () => void;
}) {
  const navigate           = useNavigate();
  const deleteStore        = useDeleteSubscriber();
  const [input, setInput]  = useState("");
  const [error, setError]  = useState("");

  const confirmed = input.trim() === name.trim();

  function handleDelete() {
    if (!confirmed) return setError("اسم المحل غير مطابق");
    deleteStore.mutate(id, {
      onSuccess: () => {
        onClose();
        navigate("/stores");
      },
      onError: (err) =>
        setError(err instanceof Error ? err.message : "حدث خطأ أثناء الحذف"),
    });
  }

  return (
    <Modal title="حذف المحل نهائياً" onClose={onClose}>
      <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700 mb-4">
        <Trash2 className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          هذا الإجراء <strong>لا يمكن التراجع عنه</strong>. سيتم حذف جميع
          بيانات المحل والفروع والمستخدمين والفواتير بشكل دائم.
        </span>
      </div>
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-slate-500">
          اكتب اسم المحل للتأكيد:{" "}
          <span className="font-bold text-slate-700">{name}</span>
        </label>
        <input
          dir="rtl"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError("");
          }}
          placeholder={name}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-red-400 transition"
        />
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          إلغاء
        </button>
        <button
          onClick={handleDelete}
          disabled={!confirmed || deleteStore.isPending}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {deleteStore.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جارٍ الحذف...
            </>
          ) : (
            <>
              <Trash2 className="h-4 w-4" />
              حذف نهائي
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────

interface EditProps {
  subscriberId: number;
  name: string;
  slug: string;
  phone: string;
  email: string;
  onClose: () => void;
}

export function EditStoreModal({ subscriberId, name, slug, phone, email, onClose }: EditProps) {
  const [n, setN]       = useState(name);
  const [s, setS]       = useState(slug);
  const [p, setP]       = useState(phone);
  const [e, setE]       = useState(email);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  function handleSave() {
    setSaving(true);
    setErrMsg(null);
    import("@/super-admin/services/subscribers.service").then(({ subscribersService }) => {
      subscribersService
        .update(subscriberId, { name: n.trim(), slug: s.trim(), owner_phone: p.trim(), owner_email: e.trim() })
        .then(() => { setSaving(false); onClose(); })
        .catch((err: unknown) => { setSaving(false); setErrMsg(err instanceof Error ? err.message : "حدث خطأ"); });
    });
  }

  return (
    <Modal title="تعديل بيانات المنشأة" onClose={onClose}>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">الاسم</label>
          <input dir="rtl" value={n} onChange={ev => setN(ev.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">الرابط</label>
          <div className="flex items-stretch rounded-lg border border-slate-200 overflow-hidden focus-within:border-indigo-400 transition">
            <span className="flex items-center px-3 text-xs text-slate-400 bg-slate-50 border-l border-slate-200 shrink-0">opticflow.sa.</span>
            <input dir="ltr" value={s} onChange={ev => setS(ev.target.value)}
              className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">جوال المالك</label>
          <input dir="ltr" value={p} onChange={ev => setP(ev.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-500">البريد</label>
          <input dir="ltr" value={e} onChange={ev => setE(ev.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
        </div>
      </div>
      {errMsg && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errMsg}</p>}
      <div className="mt-5 flex items-center justify-end gap-2">
        <button onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
          إلغاء
        </button>
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          حفظ
        </button>
      </div>
    </Modal>
  );
}
