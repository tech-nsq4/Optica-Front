import { useHealthReport, useRunHealthCheck } from "@/super-admin/hooks/useHealth";
import type { HealthCheck } from "@/super-admin/services/health.service";
import { StatusHeader } from "./StatusHeader";
import { ServicesTable } from "./ServicesTable";
import { IncidentsLog } from "./IncidentsLog";

export function SystemStatusPage() {
  const { data, isLoading, isFetching, refetch } = useHealthReport();
  const runMutation = useRunHealthCheck();

  const report = data?.data;
  const checks = report?.checks ?? [];
  const incidents = report?.incidents ?? [];

  const handleRunAction = (check: HealthCheck) => {
    runMutation.mutate(check.key);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-5" dir="rtl">
      <StatusHeader
        meta={report?.meta}
        checks={checks}
        onRefresh={() => refetch()}
        refreshing={isFetching}
      />
      <ServicesTable
        checks={checks}
        loading={isLoading}
        onRunAction={handleRunAction}
        runningKey={runMutation.isPending ? runMutation.variables : null}
      />
      <IncidentsLog incidents={incidents} loading={isLoading} />
    </div>
  );
}