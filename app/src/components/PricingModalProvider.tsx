"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { DateRange } from "react-day-picker";
import type { BusyRange } from "@/lib/availability/ranges";
import type { PricingConfig } from "@/lib/sanity/queries";
import PricingModal from "./PricingModal";

const AVAILABILITY_MAX_AGE_MS = 10 * 60 * 1000;

type PricingModalContextType = {
  openModal: () => void;
  range: DateRange | undefined;
  setRange: (range: DateRange | undefined) => void;
  config: PricingConfig | null;
  busy: BusyRange[];
  /** Fetches availability unless the copy held here is younger than 10 minutes. */
  refreshAvailability: () => void;
};

const PricingModalContext = createContext<PricingModalContextType>({
  openModal: () => {},
  range: undefined,
  setRange: () => {},
  config: null,
  busy: [],
  refreshAvailability: () => {},
});

export function usePricingModal() {
  return useContext(PricingModalContext);
}

export default function PricingModalProvider({
  config,
  children,
}: Readonly<{
  config: PricingConfig | null;
  children: React.ReactNode;
}>) {
  const [isOpen, setIsOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();
  const [busy, setBusy] = useState<BusyRange[]>([]);
  const fetchedAt = useRef(0);
  const inFlight = useRef(false);

  const refreshAvailability = useCallback(() => {
    const isFresh = Date.now() - fetchedAt.current < AVAILABILITY_MAX_AGE_MS;
    if (isFresh || inFlight.current) return;
    inFlight.current = true;
    fetch("/api/availability")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { busy: BusyRange[] } | null) => {
        if (!data) return;
        setBusy(data.busy);
        fetchedAt.current = Date.now();
      })
      .catch(() => {})
      .finally(() => {
        inFlight.current = false;
      });
  }, []);

  const openModal = useCallback(() => {
    if (!config) return;
    refreshAvailability();
    setIsOpen(true);
  }, [config, refreshAvailability]);

  const contextValue = useMemo(
    () => ({ openModal, range, setRange, config, busy, refreshAvailability }),
    [openModal, range, config, busy, refreshAvailability],
  );

  return (
    <PricingModalContext.Provider value={contextValue}>
      {children}
      {isOpen && config && (
        <PricingModal
          config={config}
          busy={busy}
          range={range}
          onRangeChange={setRange}
          onClose={() => setIsOpen(false)}
          onDatesTaken={() => {
            fetchedAt.current = 0;
            refreshAvailability();
          }}
        />
      )}
    </PricingModalContext.Provider>
  );
}
