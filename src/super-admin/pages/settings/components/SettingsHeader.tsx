const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SettingsHeader() {
  return (
    <div className="rounded-2xl bg-white px-5 py-4" style={{ boxShadow: SHADOW }}>
      <h1 className="text-2xl font-bold text-slate-800">إعدادات المنصة</h1>
      <p className="mt-0.5 text-xs text-slate-400">
        تنطبق على كل المحلات. كل تعديل هنا يُسجَّل.
      </p>
    </div>
  );
}
