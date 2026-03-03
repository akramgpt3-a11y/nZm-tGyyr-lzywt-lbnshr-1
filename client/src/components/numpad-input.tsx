import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { normalizeArabicNumbers } from "@/lib/numpad-utils";

interface NumpadInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  quickButtons?: number[];
  label?: string;
  "data-testid"?: string;
}

export function NumpadInput({ value, onChange, placeholder, quickButtons, label, "data-testid": testId }: NumpadInputProps) {
  const [showPad, setShowPad] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowPad(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleDigit(d: string) {
    onChange(value + d);
  }

  function handleBackspace() {
    onChange(value.slice(0, -1));
  }

  function handleQuick(amount: number) {
    const current = parseInt(value) || 0;
    onChange((current + amount).toString());
  }

  return (
    <div ref={ref} className="relative space-y-2">
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      <div
        className="flex items-center h-11 px-3 rounded-md border bg-background text-sm cursor-pointer"
        onClick={() => setShowPad(true)}
        data-testid={testId}
      >
        <span className={value ? "text-foreground font-bold text-lg" : "text-muted-foreground"}>
          {value ? Number(value).toLocaleString() : placeholder || "0"}
        </span>
      </div>
      <input
        type="text"
        value={value}
        onChange={e => onChange(normalizeArabicNumbers(e.target.value.replace(/[^0-9٠-٩]/g, "")))}
        className="sr-only"
        tabIndex={-1}
      />

      {quickButtons && quickButtons.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {quickButtons.map(amt => (
            <Button
              key={amt}
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-3 text-xs font-bold rounded-lg"
              style={{ borderColor: "#2E86C130", color: "#004A99" }}
              onClick={() => handleQuick(amt)}
              data-testid={`quick-btn-${amt}`}
            >
              +{amt.toLocaleString()}
            </Button>
          ))}
        </div>
      )}

      {showPad && (
        <div className="absolute z-50 top-full mt-1 right-0 w-64 p-2 bg-card border rounded-xl shadow-xl animate-slideUp" style={{ borderColor: "#004A9940" }}>
          <div className="grid grid-cols-3 gap-1.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(d => (
              <Button key={d} type="button" variant="outline" className="h-12 text-lg font-bold" onClick={() => handleDigit(d)} data-testid={`numpad-${d}`}>
                {d}
              </Button>
            ))}
            <Button type="button" variant="outline" className="h-12 text-sm" onClick={handleBackspace} data-testid="numpad-backspace">⌫</Button>
            <Button type="button" variant="outline" className="h-12 text-lg font-bold" onClick={() => handleDigit("0")} data-testid="numpad-0">0</Button>
            <Button type="button" className="h-12 text-sm text-white font-bold" style={{ background: "#004A99" }} onClick={() => setShowPad(false)} data-testid="numpad-done">تم</Button>
          </div>
        </div>
      )}
    </div>
  );
}
