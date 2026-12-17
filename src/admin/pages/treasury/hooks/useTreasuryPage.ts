import { useState } from "react";

export function useTreasuryPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  return {
    fromDate,
    toDate,
    setFromDate,
    setToDate,
  };
}
