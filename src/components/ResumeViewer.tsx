import { useEffect, useRef, useState } from "react";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { RESUME_CONFIG } from "@/lib/resume";

// PDF.js runs only after hydration, never in the server-rendered route.
export function ResumeViewer() {
  const pagesRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Loading resume…");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const host = pagesRef.current;
    if (!host) return;
    const controller = new AbortController();
    let disposed = false;
    let loadingTask: import("pdfjs-dist").PDFDocumentLoadingTask | undefined;
    setFailed(false);
    setStatus("Loading resume…");
    host.replaceChildren();

    async function load() {
      try {
        const pdfjs = await import("pdfjs-dist");
        if (disposed) return;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const url = new URL(RESUME_CONFIG.pdfUrl);
        // The admin overwrites this file: fetch fresh bytes on each visit/retry.
        url.searchParams.set("v", Date.now().toString());
        const response = await fetch(url, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Resume request failed");
        loadingTask = pdfjs.getDocument({ data: await response.arrayBuffer() });
        const pdf = await loadingTask.promise;
        for (let number = 1; number <= pdf.numPages; number++) {
          if (disposed) return;
          const page = await pdf.getPage(number);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          canvas.className = "block h-auto w-full";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `Resume page ${number} of ${pdf.numPages}`);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas unavailable");
          await page.render({ canvas, canvasContext: context, viewport }).promise;
          const text = await page.getTextContent();
          if (disposed) return;
          const figure = document.createElement("figure");
          figure.className = "mb-4 last:mb-0";
          const accessibleText = document.createElement("figcaption");
          accessibleText.className = "sr-only";
          accessibleText.textContent = text.items.map((item) => "str" in item ? item.str : "").join(" ");
          figure.append(canvas, accessibleText);
          host?.append(figure);
          page.cleanup();
        }
        if (!disposed) setStatus(`${pdf.numPages} pages loaded`);
      } catch {
        if (!disposed) {
          setFailed(true);
          setStatus("The resume preview could not load. You can still open or download the PDF above.");
        }
      }
    }
    void load();
    return () => {
      disposed = true;
      controller.abort();
      if (loadingTask) void loadingTask.destroy();
      host.replaceChildren();
    };
  }, [attempt]);

  return (
    <div className="border border-paper/10 bg-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <p role="status" className="font-mono text-[11px] text-paper/70">{status}</p>
        {failed && (
          <button type="button" onClick={() => setAttempt((value) => value + 1)} className="min-h-11 border border-signal px-4 font-mono text-[11px] text-signal focus-visible:outline-2 focus-visible:outline-signal">
            RETRY PREVIEW
          </button>
        )}
      </div>
      <div role="region" aria-label="Resume PDF pages" tabIndex={0} className="max-h-[75vh] overflow-y-auto overscroll-contain p-2 focus-visible:outline-2 focus-visible:outline-signal sm:max-h-[1100px] sm:p-4">
        <div ref={pagesRef} />
      </div>
    </div>
  );
}