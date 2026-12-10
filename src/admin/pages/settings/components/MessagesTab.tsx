import { useState } from "react";
import { Info } from "lucide-react";
import { cn }             from "@/shared/lib/utils";
import { SHADOW, MSG_TEMPLATES } from "../settingsData";
import { Toggle }         from "./shared/Toggle";
import { SaveButton }     from "./shared/SaveButton";

export function MessagesTab() {
  const [states, setStates] = useState<Record<string, boolean>>(
    Object.fromEntries(MSG_TEMPLATES.map(t => [t.key, t.defaultOn]))
  );
  const [texts, setTexts] = useState<Record<string, string>>(
    Object.fromEntries(MSG_TEMPLATES.map(t => [t.key, t.text]))
  );

  return (
    <div>
      <div className="rounded-2xl bg-white p-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-xs text-slate-500">
          <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <span>القوالب تُرسل عبر واتساب للأعمال، والرسائل النصية بديل عند فشله. المتغيرات بين <span className="font-mono">{"{ }"}</span>.</span>
        </div>
      </div>

      <div className="space-y-4">
        {MSG_TEMPLATES.map(t => (
          <div key={t.key} className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-slate-800">{t.label}</p>
              <Toggle checked={states[t.key]} onChange={() => setStates(s => ({ ...s, [t.key]: !s[t.key] }))} />
            </div>
            <textarea
              rows={2} value={texts[t.key]}
              onChange={e => setTexts(s => ({ ...s, [t.key]: e.target.value }))}
              className={cn(
                "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none resize-none transition text-right",
                states[t.key] ? "focus:border-indigo-400 bg-white" : "bg-slate-50 text-slate-400 cursor-default"
              )}
              readOnly={!states[t.key]}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-5">
        <span className="text-xs text-slate-400">رصيد الرسائل: 1,840 رسالة</span>
        <SaveButton />
      </div>
    </div>
  );
}
