import { useState, useEffect, useMemo } from "react";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type { RxRow } from "../components/RxGrid";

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

export function useExamForm(prescription?: any) {
  const [customerId, setCustomerId] = useState<number>(0);
  const [examinerId, setExaminerId] = useState<number>(0);
  const [branchId, setBranchId] = useState<number>(0);
  const [examDate, setExamDate] = useState(todayStr());
  const [examType, setExamType] = useState<"distance" | "reading" | "both">("distance");
  const [od, setOd] = useState<RxRow>({ ...EMPTY_ROW });
  const [os, setOs] = useState<RxRow>({ ...EMPTY_ROW });
  const [pdFar, setPdFar] = useState("");
  const [pdNear, setPdNear] = useState("");
  const [notes, setNotes] = useState("");
  const [amendReason, setAmendReason] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prescription) {
      setCustomerId(prescription.customer_id);
      setExaminerId(prescription.examiner_id);
      setBranchId(prescription.branch_id);
      setExamDate(prescription.examined_at);
      setExamType(prescription.type);

      setOd({
        sph: prescription.od?.sph?.toFixed(2) ?? "",
        cyl: prescription.od?.cyl?.toFixed(2) ?? "",
        axis: prescription.od?.axis?.toString() ?? "",
        add: prescription.od?.add?.toFixed(2) ?? "",
        prism: "",
        base: "",
        va: prescription.od?.va ?? "",
      });

      setOs({
        sph: prescription.os?.sph?.toFixed(2) ?? "",
        cyl: prescription.os?.cyl?.toFixed(2) ?? "",
        axis: prescription.os?.axis?.toString() ?? "",
        add: prescription.os?.add?.toFixed(2) ?? "",
        prism: "",
        base: "",
        va: prescription.os?.va ?? "",
      });

      setPdFar(prescription.pd_far?.toString() ?? "");
      setPdNear(prescription.pd_near?.toString() ?? "");
      setNotes(prescription.notes ?? "");
    }
  }, [prescription]);

  const axisError = useMemo(() => isBadAxis(od.axis) || isBadAxis(os.axis), [od.axis, os.axis]);
  const showNear = examType === "reading" || examType === "both";
  const pdFarMissing = submitted && !pdFar.trim();

  return {
    customerId,
    examinerId,
    branchId,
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
    amendReason,
    setAmendReason,
    submitted,
    setSubmitted,
    axisError,
    showNear,
    pdFarMissing,
    isCylAxisMismatch,
  };
}
