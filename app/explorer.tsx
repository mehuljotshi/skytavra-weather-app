import { useState } from "react";
import { Check, ChevronDown, CodeXml, Copy } from "lucide-react";
import type { Weather } from "@/lib/weather";

function highlighted(data: Weather) {
  return JSON.stringify(data, null, 2).split(/("(?:\\.|[^"\\])*":?|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|true|false|null)/gi)
    .map((token, i) => i % 2 ? <span key={i} className={token.endsWith(":") ? "key" :
      token.startsWith('"') ? "string" : "number"}>{token}</span> : token);
}

export function Explorer({data, raw, status, duration}: {data: Weather; raw: string; status: number; duration: number}) {
  const [open, setOpen] = useState(false);
  const [formatted, setFormatted] = useState(false);
  const [copy, setCopy] = useState("Copy JSON");
  async function copyJson() {
    try {
      await navigator.clipboard.writeText(formatted ? JSON.stringify(data,null,2) : raw);
      setCopy("Copied");
    } catch {
      const panel = document.getElementById("payload");
      const selection = window.getSelection();
      if (!panel || !selection) return;
      selection.selectAllChildren(panel);
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { /* Keep selected for manual copy. */ }
      if (copied) selection.removeAllRanges();
      setCopy(copied ? "Copied" : "Selected — press Ctrl/Cmd+C");
    }
    setTimeout(() => setCopy("Copy JSON"), 2500);
  }
  return <section className="explorer panel">
    <h2><button className="flex items-center w-full" aria-expanded={open} aria-controls="response"
      onClick={() => setOpen(!open)}><CodeXml size={21}/>Explore API Response
      <ChevronDown size={19}/></button></h2>
    <div id="response" hidden={!open}>
      <div className="toolbar flex items-center flex-wrap">
        <div role="tablist" aria-label="JSON format">
          {["Raw JSON","Formatted JSON"].map((label,i) => <button role="tab" key={label}
            id={`tab${i}`} aria-selected={formatted === !!i} tabIndex={formatted === !!i ? 0 : -1}
            aria-controls="payload" onClick={() => setFormatted(!!i)} onKeyDown={event => {
              if (["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) {
                event.preventDefault();
                const next = event.key === "Home" ? false : event.key === "End" ? true : !formatted;
                setFormatted(next);
                document.getElementById(`tab${+next}`)?.focus();
              }
            }}>{label}</button>)}
        </div>
        <span>{status} OK · {duration} ms</span>
        <button onClick={copyJson} aria-live="polite">{copy === "Copied" ? <Check size={14}/> : <Copy size={14}/>}{copy}</button>
      </div>
      <pre id="payload" tabIndex={0} role="tabpanel" aria-labelledby={`tab${+formatted}`}>
        {open && (formatted ? highlighted(data) : raw)}
      </pre>
    </div>
  </section>;
}
