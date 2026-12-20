import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Ban, Layers, LogIn, Power, Trash2, Pencil, Wallet, ShieldAlert, Minus, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  useUpdateSubscriberStatus, useDeleteSubscriber, useImpersonate,
  useChangePlan, useAddCredit, useUpdateSubscriber,
} from "@/super-admin/hooks/useSubscribers";
import { usePlans } from "@/super-admin/hooks/usePlans";
import { useAppStore } from "@/shared/store/useAppStore";
import type { SubscriberUser } from "@/admin/services/auth.service";
import { formatSAR, fromSAR, SUSPEND_REASONS } from "@/shared/lib/format";
import {
  Modal, ModalFooter, Notice, ErrorText, Field, Button, Choice, Select, inputCls,
} from "./ui";

const errMsg = (e: unknown) => (e instanceof Error ? e.message : "حدث خطأ، حاول مرة ثانية");

// ─── الدخول للدعم ─────────────────────────────────────────────────────────────
export function LoginModal({ subscriberId, storeName, onClose }: {
  subscriberId: number; storeName: string; onClose: () => void;
}) {
  const navigate     = useNavigate();
  const setAdminAuth = useAppStore(s => s.setAdminAuth);
  const impersonate  = useImpersonate();

  const [reason, setReason] = useState("");
  const [mode,   setMode]   = useState<"read" | "full">("read");
  const [error,  setError]  = useState("");

  function submit() {
    setError("");
    if (!reason.trim()) return setError("اكتب سبب الدخول");
    impersonate.mutate({ id: subscriberId, mode, reason: reason.trim() }, {
      onSuccess: ({ data }) => {
        const { token, user, subscriber } = data;
        const u: SubscriberUser = {
          id: user.id, name: user.name, phone: user.phone, email: user.email, title: user.title,
          employee_no: user.employee_no, all_branches: user.all_branches,
          default_branch_id: user.default_branch_id, must_change_password: user.must_change_password,
          is_active: user.is_active, last_login_at: user.last_login_at,
          created_at: user.created_at, updated_at: user.updated_at,
          subscriber: { id: subscriber.id, name: subscriber.name, slug: subscriber.slug, status: "active" },
        };
        setAdminAuth(token, u);
        onClose();
        navigate("/dashboard");
      },
      onError: e => setError(errMsg(e)),
    });
  }

  return (
    <Modal title="الدخول لحساب المحل" subtitle={storeName} icon={LogIn} onClose={onClose}>
      <Notice>سيظهر للمحل شريط «فريق الدعم داخل حسابك»، وكل إجراء يُسجَّل باسمك.</Notice>
      <div className="space-y-4">
        <Field label="السبب" required htmlFor="login-reason">
          <input
            id="login-reason" value={reason} onChange={e => setReason(e.target.value)}
            placeholder="مثال: تذكرة #2219 ربط زاتكا" className={inputCls}
          />
        </Field>
        <Field label="الصلاحية">
          <Choice
            value={mode} onChange={setMode}
            options={[
              { id: "read", label: "قراءة فقط", hint: "مشاهدة بدون تعديل" },
              { id: "full", label: "تعديل كامل", hint: "كل صلاحيات المالك" },
            ]}
          />
        </Field>
        <ErrorText>{error}</ErrorText>
      </div>
      <ModalFooter>
        <Button variant="primary" icon={LogIn} loading={impersonate.isPending} onClick={submit}>دخول</Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── تغيير الباقة ─────────────────────────────────────────────────────────────
export function ChangePlanModal({ subscriberId, currentPlanId, currentBranchCount, onClose }: {
  subscriberId: number; currentPlanId: number; currentBranchCount: number; onClose: () => void;
}) {
  const { data } = usePlans();
  const plans    = data?.data.plans ?? [];
  const change   = useChangePlan();

  const [planId, setPlanId]       = useState(String(currentPlanId));
  const [branches, setBranches]   = useState(Math.max(1, currentBranchCount || 1));
  const [effective, setEffective] = useState<"now" | "next_cycle">("now");
  const [error, setError]         = useState("");

  const unchanged = Number(planId) === currentPlanId && branches === currentBranchCount;

  function submit() {
    setError("");
    if (!planId) return setError("اختر الباقة");
    change.mutate(
      { id: subscriberId, plan_id: Number(planId), branch_count: branches, effective },
      { onSuccess: onClose, onError: e => setError(errMsg(e)) }
    );
  }

  return (
    <Modal title="تغيير الباقة" subtitle="اختر الباقة وعدد الفروع ووقت التطبيق" icon={Layers} onClose={onClose}>
      <div className="space-y-4">
        <Field label="الباقة الجديدة" required>
          <Select
            value={planId} onChange={setPlanId} placeholder="اختر الباقة"
            options={plans.map(p => ({
              value: String(p.id),
              label: p.name_ar + (p.id === currentPlanId ? " (الحالية)" : ""),
              hint:  `${formatSAR(p.price)} / فرع`,
            }))}
          />
        </Field>

        <Field label="عدد الفروع">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="إنقاص" onClick={() => setBranches(b => Math.max(1, b - 1))}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 active:scale-95">
              <Minus className="h-4 w-4" />
            </button>
            <input
              dir="ltr" type="number" min={1} value={branches}
              onChange={e => setBranches(Math.max(1, Number(e.target.value) || 1))}
              className={cn(inputCls, "text-center font-bold")}
            />
            <button type="button" aria-label="زيادة" onClick={() => setBranches(b => b + 1)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 active:scale-95">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </Field>

        <Field label="يسري">
          <Choice
            value={effective} onChange={setEffective}
            options={[
              { id: "now",        label: "فوراً",          hint: "مع احتساب فرق المدة" },
              { id: "next_cycle", label: "الدورة القادمة", hint: "عند التجديد" },
            ]}
          />
        </Field>
        <ErrorText>{error}</ErrorText>
      </div>
      <ModalFooter>
        <Button variant="primary" loading={change.isPending} disabled={unchanged} onClick={submit}>تأكيد التغيير</Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── رصيد / خصم ───────────────────────────────────────────────────────────────
export function AddCreditModal({ subscriberId, onClose }: { subscriberId: number; onClose: () => void }) {
  const add = useAddCredit();
  const [kind, setKind]     = useState<"credit" | "discount">("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError]   = useState("");

  function submit() {
    const value = Number(amount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) return setError("أدخل مبلغاً صحيحاً أكبر من صفر");
    if (!reason.trim()) return setError("اكتب سبب التعديل");
    setError("");
    add.mutate(
      { id: subscriberId, amount: fromSAR(value) * (kind === "discount" ? -1 : 1), reason: reason.trim() },
      { onSuccess: onClose, onError: e => setError(errMsg(e)) }
    );
  }

  return (
    <Modal title="إضافة رصيد أو خصم" icon={Wallet} tone="emerald" onClose={onClose}>
      <div className="space-y-4">
        <Choice
          value={kind} onChange={setKind}
          options={[
            { id: "credit",   label: "إضافة رصيد", hint: "يُخصم من الفواتير القادمة" },
            { id: "discount", label: "خصم",         hint: "تقليل الرصيد الحالي" },
          ]}
        />
        <Field label="المبلغ" required htmlFor="credit-amount">
          <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
            <span className="border-l border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-500">ر.س</span>
            <input
              id="credit-amount" dir="ltr" inputMode="decimal" placeholder="0.00" value={amount}
              onChange={e => { setAmount(e.target.value); setError(""); }}
              className="flex-1 bg-transparent px-3.5 py-2.5 text-right text-sm font-bold outline-none"
            />
          </div>
        </Field>
        <Field label="السبب" required htmlFor="credit-reason">
          <input
            id="credit-reason" value={reason} placeholder="مثال: تعويض عن انقطاع الخدمة" className={inputCls}
            onChange={e => { setReason(e.target.value); setError(""); }}
          />
        </Field>
        <ErrorText>{error}</ErrorText>
      </div>
      <ModalFooter>
        <Button variant="primary" loading={add.isPending} onClick={submit}>
          {kind === "credit" ? "إضافة الرصيد" : "تطبيق الخصم"}
        </Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── إيقاف ────────────────────────────────────────────────────────────────────
export function SuspendModal({ id, name, onClose }: { id: number; name: string; onClose: () => void }) {
  const update = useUpdateSubscriberStatus();
  const [reason, setReason] = useState("non_payment");
  const [error, setError]   = useState("");

  return (
    <Modal title="إيقاف الحساب" subtitle={name} icon={Ban} tone="amber" onClose={onClose}>
      <Notice>
        يصبح الحساب للقراءة فقط: لا بيع ولا فواتير جديدة، ويبقى بإمكانهم رؤية وتصدير بياناتهم.
      </Notice>
      <div className="space-y-4">
        <Field label="السبب" required>
          <Select value={reason} onChange={setReason} options={SUSPEND_REASONS} />
        </Field>
        <ErrorText>{error}</ErrorText>
      </div>
      <ModalFooter>
        <Button
          variant="danger-solid" icon={Ban} loading={update.isPending}
          onClick={() => update.mutate({ id, status: "suspended", reason }, { onSuccess: onClose, onError: e => setError(errMsg(e)) })}
        >
          إيقاف الحساب
        </Button>
        <Button onClick={onClose}>تراجع</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── إعادة التفعيل ────────────────────────────────────────────────────────────
export function ActivateModal({ id, name, onClose }: { id: number; name: string; onClose: () => void }) {
  const update = useUpdateSubscriberStatus();
  const [error, setError] = useState("");

  return (
    <Modal title="إعادة تفعيل الحساب" subtitle={name} icon={Power} tone="emerald" onClose={onClose}>
      <p className="text-sm leading-6 text-slate-600">
        سيعود الحساب للعمل بشكل كامل، ويقدر المحل يبيع ويصدر الفواتير من جديد.
      </p>
      <div className="mt-4"><ErrorText>{error}</ErrorText></div>
      <ModalFooter>
        <Button
          variant="primary" icon={Power} loading={update.isPending}
          onClick={() => update.mutate({ id, status: "active" }, { onSuccess: onClose, onError: e => setError(errMsg(e)) })}
        >
          تفعيل الحساب
        </Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── حذف ──────────────────────────────────────────────────────────────────────
export function DeleteStoreModal({ id, name, onClose }: { id: number; name: string; onClose: () => void }) {
  const navigate = useNavigate();
  const del      = useDeleteSubscriber();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const confirmed = input.trim() === name.trim();

  return (
    <Modal title="حذف المحل نهائياً" subtitle={name} icon={ShieldAlert} tone="red" onClose={onClose}>
      <Notice tone="red">
        هذا الإجراء <strong>لا يمكن التراجع عنه</strong>. سيتم حذف بيانات المحل والفروع والمستخدمين والفواتير بشكل دائم.
      </Notice>
      <Field label={`اكتب اسم المحل للتأكيد: ${name}`} htmlFor="delete-confirm">
        <input
          id="delete-confirm" value={input} placeholder={name} className={inputCls}
          onChange={e => { setInput(e.target.value); setError(""); }}
        />
      </Field>
      <div className="mt-3"><ErrorText>{error}</ErrorText></div>
      <ModalFooter>
        <Button
          variant="danger-solid" icon={Trash2} loading={del.isPending} disabled={!confirmed}
          onClick={() => del.mutate(id, {
            onSuccess: () => { onClose(); navigate("/stores"); },
            onError: e => setError(errMsg(e)),
          })}
        >
          حذف نهائي
        </Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── تعديل البيانات ───────────────────────────────────────────────────────────
export function EditStoreModal({ subscriberId, name, slug, phone, email, onClose }: {
  subscriberId: number; name: string; slug: string; phone: string; email: string; onClose: () => void;
}) {
  const update = useUpdateSubscriber();
  const [n, setN] = useState(name);
  const [s, setS] = useState(slug);
  const [p, setP] = useState(phone);
  const [e, setE] = useState(email);
  const [error, setError] = useState("");

  function submit() {
    if (!n.trim() || !s.trim()) return setError("الاسم والرابط مطلوبين");
    setError("");
    update.mutate(
      { id: subscriberId, body: { name: n.trim(), slug: s.trim(), owner_phone: p.trim(), owner_email: e.trim() } },
      { onSuccess: onClose, onError: err => setError(errMsg(err)) }
    );
  }

  return (
    <Modal title="تعديل بيانات المنشأة" icon={Pencil} onClose={onClose}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="الاسم" required htmlFor="edit-name">
          <input id="edit-name" value={n} onChange={ev => setN(ev.target.value)} className={inputCls} />
        </Field>
        <Field label="الرابط" required htmlFor="edit-slug">
          <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100" dir="ltr">
            <input id="edit-slug" value={s} onChange={ev => setS(ev.target.value)}
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none" />
            <span className="border-l border-slate-200 bg-slate-100 px-2.5 py-2.5 text-[11px] text-slate-400">.opticflow.sa</span>
          </div>
        </Field>
        <Field label="جوال المالك" htmlFor="edit-phone">
          <input id="edit-phone" dir="ltr" value={p} onChange={ev => setP(ev.target.value)} className={cn(inputCls, "text-right")} />
        </Field>
        <Field label="البريد" htmlFor="edit-email">
          <input id="edit-email" dir="ltr" value={e} onChange={ev => setE(ev.target.value)} className={cn(inputCls, "text-right")} />
        </Field>
      </div>
      <div className="mt-3"><ErrorText>{error}</ErrorText></div>
      <ModalFooter>
        <Button variant="primary" loading={update.isPending} onClick={submit}>حفظ التعديلات</Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}