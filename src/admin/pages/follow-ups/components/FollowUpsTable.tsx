import { useState } from "react";
import { useToast } from "@/shared/components/ToastContainer";
import { SHADOW } from "../followUpsData";
import { useStartSale, useCloseFollowUp } from "@/admin/hooks/useFollowUps";
import type { FollowUp } from "@/admin/services/followups.service";
import { TableHeader } from "./TableHeader";
import { FollowUpTableRow } from "./FollowUpTableRow";
import { TablePagination } from "./TablePagination";
import { CloseFollowUpModal } from "./CloseFollowUpModal";

interface Props {
  followUps: FollowUp[];
  total: number;
  page: number;
  pageCount: number;
  onPage: (p: number) => void;
}

export function FollowUpsTable({ followUps, total, page, pageCount, onPage }: Props) {
  const toast = useToast();
  const [closingId, setClosingId] = useState<number | null>(null);
  const [closeReason, setCloseReason] = useState<"later" | "not_interested" | "other">("later");
  const [closeNote, setCloseNote] = useState("");

  const startSaleMutation = useStartSale();
  const closeFollowUpMutation = useCloseFollowUp();

  const handleStartSale = (followUpId: number) => {
    startSaleMutation.mutate(followUpId, {
      onSuccess: () => {
        toast.success("تم بدء عملية البيع بنجاح");
      },
      onError: (error: any) => {
        toast.error(error?.message || "فشل في بدء عملية البيع");
      },
    });
  };

  const handleCloseClick = (followUpId: number) => {
    setClosingId(followUpId);
  };

  const handleCloseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!closingId) return;

    closeFollowUpMutation.mutate(
      {
        followUpId: closingId,
        payload: {
          reason: closeReason,
          note: closeNote || undefined,
        },
      },
      {
        onSuccess: () => {
          setClosingId(null);
          setCloseNote("");
          setCloseReason("later");
          toast.success("تم إغلاق المتابعة بنجاح");
        },
        onError: (error: any) => {
          toast.error(error?.message || "فشل في إغلاق المتابعة");
        },
      }
    );
  };

  return (
    <>
      <div className="rounded-2xl bg-white overflow-hidden border border-slate-200" style={{ boxShadow: SHADOW }}>
        <table className="w-full text-right text-sm border-collapse" dir="rtl">
          <TableHeader />
          <tbody>
            {followUps.map((fu) => (
              <FollowUpTableRow
                key={fu.id}
                followUp={fu}
                onStartSale={handleStartSale}
                onClose={handleCloseClick}
                isStartingLoading={startSaleMutation.isPending}
              />
            ))}
          </tbody>
        </table>

        {followUps.length === 0 && (
          <div className="flex h-28 items-center justify-center">
            <p className="text-sm text-slate-400">لا توجد متابعات</p>
          </div>
        )}

        <TablePagination page={page} pageCount={pageCount} total={total} onPage={onPage} />
      </div>

      <CloseFollowUpModal
        isOpen={closingId !== null}
        onClose={() => setClosingId(null)}
        onSubmit={handleCloseSubmit}
        reason={closeReason}
        onReasonChange={setCloseReason}
        note={closeNote}
        onNoteChange={setCloseNote}
        isLoading={closeFollowUpMutation.isPending}
      />
    </>
  );
}
