import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type { RxRow } from "../components/RxGrid";
import type { Prescription } from "@/admin/services/prescriptions.service";

const EMPTY_ROW: RxRow = { sph: "", cyl: "", axis: "", add: "", prism: "", base: "", va: "" };
const todayStr = () => todayBusinessDateKey();

function isBadAxis(a: string) {
  if (a === "") return false;
  const v = parseFloat(a);
  return isNaN(v) || v < 0 || v > 180;
}

function isCylAxisMismatch(r: RxRow) {
  const hasCyl = r.cyl !== "" && parseFloat(r.cyl) !== 0;
  const hasAxis = r.axis !== "";
  return hasCyl !== hasAxis;
}

function rowFromPrev(p: Prescription, side: "od" | "os"): RxRow {
  const v = side === "od" ? p.od : p.os;
  if (!v) return { ...EMPTY_ROW };

  return {
    sph: v.sph != null ? Number(v.sph).toFixed(2) : "",
    cyl: v.cyl != null ? Number(v.cyl).toFixed(2) : "",
    axis: v.axis != null ? String(v.axis) : "",
    add: v.add != null ? Number(v.add).toFixed(2) : "",
    prism: "",
    base: "",
    va: v.va || "",
  };
}

export function useNewExamForm(context?: any) {
  const [searchParams] = useSearchParams();
  const customerIdParam = searchParams.get("customer_id");

  const [customerId, setCustomerId] = useState<number>(Number(customerIdParam) || 0);
  const [examinerId, setExaminerId] = useState<number>(0);
  const [branchId, setBranchId] = useState<number>(0);
  const [examDate, setExamDate] = useState(todayStr());
  const [examType, setExamType] = useState<"distance" | "reading" | "both">("distance");
  const [od, setOd] = useState<RxRow>({ ...EMPTY_ROW });
  const [os, setOs] = useState<RxRow>({ ...EMPTY_ROW });
  const [pdFar, setPdFar] = useState("");
  const [pdNear, setPdNear] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (context?.defaults) {
      const defaultExaminerId = context.defaults.examiner_id;

      const examinerExists = context.examiners?.some((e: any) => {
        if (e.id !== defaultExaminerId) return false;
        const title = (e.title ?? "").toLowerCase();
        return (
          title.includes("أخصائ") ||
          title.includes("اخصائ") ||
          title.includes("فاحص") ||
          title.includes("examiner") ||
          title.includes("optometrist") ||
          title.includes("optician") ||
          title.includes("specialist")
        );
      });

      if (examinerExists) {
        setExaminerId(defaultExaminerId);
      }

      setBranchId(context.defaults.branch_id);
      setExamDate(context.defaults.examined_at || todayStr());
      setExamType(context.defaults.type);
    }
  }, [context]);

  const axisError = useMemo(() => isBadAxis(od.axis) || isBadAxis(os.axis), [od.axis, os.axis]);
  const showNear = examType === "reading" || examType === "both";
  const pdFarMissing = submitted && !pdFar.trim();

  function copyPrev() {
    const prev = context?.previous;
    if (!prev) return;
    setOd(rowFromPrev(prev, "od"));
    setOs(rowFromPrev(prev, "os"));
    if (prev.pd_far != null) setPdFar(String(prev.pd_far));
  }

  function handleCustomerChange(v: string) {
    setCustomerId(Number(v));
    setOd({ ...EMPTY_ROW });
    setOs({ ...EMPTY_ROW });
    setPdFar("");
    setPdNear("");
    setSubmitted(false);
  }

  return {
    customerId,
    setCustomerId: handleCustomerChange,
    examinerId,
    setExaminerId,
    branchId,
    setBranchId,
    examDate,
    setExamDate,
    examType,
    setExamType,
    od,
    setOd,
    os,
    setOs,
    pdFar,
    setPdFar,
    pdNear,
    setPdNear,
    notes,
    setNotes,
    submitted,
    setSubmitted,
    axisError,
    showNear,
    pdFarMissing,
    copyPrev,
    isCylAxisMismatch,
  };
}
