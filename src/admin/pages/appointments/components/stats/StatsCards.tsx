import { Calendar, Clock, CheckCircle2, Users } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../../constants";
import type { Appointment } from "../../types";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

function StatCard({ label, value, icon, color, bgColor }: StatCardProps) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", bgColor)}>
          <div className={color}>{icon}</div>
        </div>
      </div>
    </div>
  );
}

interface Props {
  appointments: Appointment[];
}

export function StatsCards({ appointments }: Props) {
  const total = appointments.length;
  
  const confirmed = appointments.filter(a => a.status === "confirmed").length;
  const done = appointments.filter(a => a.status === "done").length;
  const newAppts = appointments.filter(a => a.isNew && !a.viewedAt).length;
  
  // Count unique customers
  const uniqueCustomers = new Set(appointments.map(a => a.customer)).size;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <StatCard
        label="إجمالي المواعيد"
        value={total}
        icon={<Calendar className="h-6 w-6" />}
        color="text-indigo-600"
        bgColor="bg-indigo-100"
      />
      
      <StatCard
        label="محجوز"
        value={confirmed}
        icon={<Clock className="h-6 w-6" />}
        color="text-amber-600"
        bgColor="bg-amber-100"
      />
      
      <StatCard
        label="مكتمل"
        value={done}
        icon={<CheckCircle2 className="h-6 w-6" />}
        color="text-emerald-600"
        bgColor="bg-emerald-100"
      />
      
      <div className="relative">
        {newAppts > 0 && (
          <span className="absolute -top-2 -right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white animate-pulse">
            {newAppts}
          </span>
        )}
        <StatCard
          label="العملاء"
          value={uniqueCustomers}
          icon={<Users className="h-6 w-6" />}
          color="text-violet-600"
          bgColor="bg-violet-100"
        />
      </div>
    </div>
  );
}
