import { useState, useEffect, useMemo } from "react";
import { co2 } from "@tgwf/co2";

/**
 * Custom React hook to monitor network activity and calculate estimated CO2 emissions
 * based on the Sustainable Web Design (SWD) model from CO2.js (@tgwf/co2).
 *
 * Replaces the buggy 'react-carbon-footprint' wrapper so there are ZERO React 19
 * peer-dependency conflicts or bundler import errors on other machines.
 */
export function useCarbonFootprint() {
  const [bytesTransferred, setBytesTransferred] = useState(0);

  useEffect(() => {
    let accumulatedBytes = 0;

    const sumTransfer = (entries) => {
      const added = entries
        .filter((entry) => "transferSize" in entry && entry.transferSize > 0)
        .reduce((sum, entry) => sum + entry.transferSize, 0);

      accumulatedBytes += added;
      setBytesTransferred(accumulatedBytes);
    };

    // 1. Initial measurement of resources loaded so far
    if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
      sumTransfer(performance.getEntriesByType("resource"));
    }

    // 2. Real-time observer for ongoing network resources
    if (typeof PerformanceObserver !== "undefined") {
      try {
        const observer = new PerformanceObserver((list) => {
          sumTransfer(list.getEntries());
        });
        observer.observe({ entryTypes: ["resource"] });
        return () => observer.disconnect();
      } catch (e) {
        // Fallback gracefully if resource observer not supported in environment
      }
    }
  }, []);

  const gCO2 = useMemo(() => {
    try {
      const swd = new co2({ model: "swd" });
      return swd.perByte(bytesTransferred);
    } catch {
      return 0;
    }
  }, [bytesTransferred]);

  return [gCO2, bytesTransferred];
}

export default useCarbonFootprint;
