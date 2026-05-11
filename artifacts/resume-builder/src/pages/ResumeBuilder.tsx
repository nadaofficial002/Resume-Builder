import { useState, useEffect, useCallback, useRef } from "react";
import { useResumeStore } from "@/hooks/useResumeStore";
import { ResumePreview } from "@/components/ResumePreview";
import Step1Personal from "@/components/steps/Step1Personal";
import Step2Experience from "@/components/steps/Step2Experience";
import Step3Education from "@/components/steps/Step3Education";
import Step4Skills from "@/components/steps/Step4Skills";
import Step5Extras from "@/components/steps/Step5Extras";
import type { PersonalInfo, TemplateType } from "@/types";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const STEPS = [
  { id: 1, name: "Personal" },
  { id: 2, name: "Experience" },
  { id: 3, name: "Education" },
  { id: 4, name: "Skills" },
  { id: 5, name: "Extras & Template" },
];


export default function ResumeBuilder() {
  const store = useResumeStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [visitedSteps, setVisitedSteps] = useState<Set<number>>(new Set([1]));
  const [showDraftPrompt, setShowDraftPrompt] = useState(false);
  const [showPreviewMobile, setShowPreviewMobile] = useState(false);
  const [errors, setErrors] = useState<Record<string, unknown>>({});
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: "", visible: false });
  const [pdfLoading, setPdfLoading] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (store.hasDraft) setShowDraftPrompt(true);
  }, [store.hasDraft]);

  useEffect(() => {
    const computeScale = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth - 32;
        const scale = Math.min(containerWidth / 794, 1);
        setPreviewScale(scale);
      }
    };
    computeScale();
    window.addEventListener("resize", computeScale);
    return () => window.removeEventListener("resize", computeScale);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 3000);
  }, []);

  const handleSaveDraft = () => {
    store.saveDraft();
    showToast("Draft saved!");
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, unknown> = {};
    if (step === 1) {
      const p = store.data.personal;
      const stepErrors: Partial<Record<keyof PersonalInfo, string>> = {};
      if (!p.fullName.trim()) stepErrors.fullName = "Full name is required";
      if (!p.title.trim()) stepErrors.title = "Professional title is required";
      if (!p.email.trim()) stepErrors.email = "Email is required";
      if (!p.phone.trim()) stepErrors.phone = "Phone is required";
      if (!p.location.trim()) stepErrors.location = "Location is required";
      if (Object.keys(stepErrors).length) {
        newErrors.personal = stepErrors;
        setErrors(newErrors);
        return false;
      }
    }
    if (step === 2) {
      const expErrors: Record<string, Record<string, string>> = {};
      store.data.experience.forEach((exp) => {
        const e: Record<string, string> = {};
        if (!exp.company.trim()) e.company = "Company is required";
        if (!exp.jobTitle.trim()) e.jobTitle = "Job title is required";
        if (!exp.startDate) e.startDate = "Start date is required";
        if (Object.keys(e).length) expErrors[exp.id] = e;
      });
      if (Object.keys(expErrors).length) {
        newErrors.experience = expErrors;
        setErrors(newErrors);
        return false;
      }
    }
    if (step === 3) {
      const eduErrors: Record<string, Record<string, string>> = {};
      store.data.education.forEach((edu) => {
        const e: Record<string, string> = {};
        if (!edu.institution.trim()) e.institution = "Institution is required";
        if (!edu.degree.trim()) e.degree = "Degree is required";
        if (Object.keys(e).length) eduErrors[edu.id] = e;
      });
      if (Object.keys(eduErrors).length) {
        newErrors.education = eduErrors;
        setErrors(newErrors);
        return false;
      }
    }
    setErrors({});
    return true;
  };

  const goNext = () => {
    if (!validateStep(currentStep)) return;
    const next = Math.min(currentStep + 1, STEPS.length);
    setCurrentStep(next);
    setVisitedSteps((prev) => new Set([...prev, next]));
  };

  const goPrev = () => {
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const goToStep = (step: number) => {
    if (!visitedSteps.has(step) && step > currentStep) return;
    setCurrentStep(step);
  };

  const downloadPdf = async () => {
    const el = document.getElementById("resume-preview");
    if (!el) return;
    setPdfLoading(true);
    try {
      const name = store.data.personal.fullName || "Resume";

      // Clone the element and place it off-screen, free of any CSS transforms
      // or overflow:hidden containers that would cause html2canvas to capture blank.
      const clone = el.cloneNode(true) as HTMLElement;
      clone.style.cssText = [
        "position: fixed",
        "top: 0",
        "left: -9999px",
        "width: 794px",
        "min-height: 1123px",
        "transform: none",
        "z-index: -9999",
        "background: #ffffff",
        "overflow: visible",
      ].join(";");
      document.body.appendChild(clone);

      // Small delay so the browser paints the clone before capture
      await new Promise((r) => setTimeout(r, 100));

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        width: 794,
        windowWidth: 794,
        logging: false,
        backgroundColor: "#ffffff",
      });

      document.body.removeChild(clone);

      // A4 dimensions
      const PAGE_W_MM = 210;
      const PAGE_H_MM = 297;
      const PX_TO_MM = PAGE_W_MM / 794; // mm per logical pixel

      // Canvas is 2x scale. One A4 page = 1123 logical px = 2246 canvas px.
      const pageHeightPx = Math.round(1123 * 2);

      // Find a safe row to cut at — scan upward from targetY to find a
      // light/empty row so we never slice through a line of text.
      const findBreak = (targetY: number): number => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return targetY;
        // Sample the right 60% of the canvas (avoids sidebar backgrounds)
        const startX = Math.floor(canvas.width * 0.4);
        const sampleW = canvas.width - startX;
        const scanRange = Math.min(300, targetY); // px to scan upward
        for (let y = targetY; y > targetY - scanRange; y--) {
          const { data } = ctx.getImageData(startX, y, sampleW, 1);
          let isLight = true;
          for (let i = 0; i < data.length; i += 4) {
            if ((data[i] + data[i + 1] + data[i + 2]) / 3 < 215) {
              isLight = false;
              break;
            }
          }
          if (isLight) return y;
        }
        return targetY; // fallback: exact boundary
      };

      // Build page slices with smart break points
      const breakPoints: number[] = [0];
      let cursor = 0;
      while (cursor + pageHeightPx < canvas.height) {
        const rawBreak = cursor + pageHeightPx;
        const safeBreak = findBreak(rawBreak);
        breakPoints.push(safeBreak);
        cursor = safeBreak;
      }
      breakPoints.push(canvas.height);

      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

      for (let i = 0; i < breakPoints.length - 1; i++) {
        if (i > 0) pdf.addPage("a4", "portrait");

        const sliceTopPx = breakPoints[i];
        const sliceHeightPx = breakPoints[i + 1] - sliceTopPx;

        // Extract this page's slice into a fresh canvas
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = sliceHeightPx;
        const sliceCtx = sliceCanvas.getContext("2d")!;
        sliceCtx.fillStyle = "#ffffff";
        sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        sliceCtx.drawImage(canvas, 0, -sliceTopPx);

        const sliceData = sliceCanvas.toDataURL("image/jpeg", 0.98);

        // Logical height of this slice in mm (canvas is 2x so divide by 2)
        const sliceHeightMm = (sliceHeightPx / 2) * PX_TO_MM;

        // Place the slice starting at the top-left corner of the PDF page
        pdf.addImage(sliceData, "JPEG", 0, 0, PAGE_W_MM, sliceHeightMm);
      }

      pdf.save(`${name}-Resume.pdf`);
      showToast("📄 Resume downloaded!");
    } catch (err) {
      console.error("PDF generation error:", err);
      showToast("Failed to generate PDF. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  const personalErrors = (errors.personal as Partial<Record<keyof PersonalInfo, string>>) || {};
  const expErrors = (errors.experience as Record<string, Record<string, string>>) || {};
  const eduErrors = (errors.education as Record<string, Record<string, string>>) || {};

  return (
    <div className="min-h-screen bg-[#0F0A1E] flex flex-col font-sans">
      {showDraftPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[hsl(258_50%_11%)] border border-[hsl(258_35%_22%)] rounded-2xl p-8 max-w-md mx-4 shadow-2xl">
            <div className="text-2xl mb-3">📋</div>
            <h2 className="text-xl font-bold text-[hsl(260_20%_90%)] mb-2">Resume draft found</h2>
            <p className="text-[hsl(260_15%_60%)] mb-6 text-sm">
              You have a previously saved draft. Would you like to continue editing it?
            </p>
            <div className="flex gap-3">
              <button
                data-testid="button-continue-draft"
                onClick={() => setShowDraftPrompt(false)}
                className="flex-1 py-2.5 bg-[hsl(262_83%_66%)] text-white font-semibold rounded-xl hover:bg-[hsl(262_83%_60%)] transition-colors"
              >
                Yes, continue
              </button>
              <button
                data-testid="button-start-fresh"
                onClick={() => { store.startFresh(); setShowDraftPrompt(false); }}
                className="flex-1 py-2.5 bg-[hsl(258_40%_18%)] text-[hsl(260_20%_80%)] font-semibold rounded-xl hover:bg-[hsl(258_40%_23%)] transition-colors border border-[hsl(258_35%_28%)]"
              >
                Start fresh
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.visible && (
        <div className="fixed top-4 right-4 z-50 bg-[hsl(258_50%_14%)] border border-[hsl(258_35%_28%)] text-[hsl(260_20%_90%)] px-5 py-3 rounded-xl shadow-xl text-sm font-medium animate-in slide-in-from-right">
          {toast.message}
        </div>
      )}

      {pdfLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[hsl(258_50%_11%)] border border-[hsl(258_35%_22%)] rounded-2xl p-8 text-center shadow-2xl">
            <div className="w-8 h-8 border-4 border-[hsl(262_83%_66%)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[hsl(260_20%_85%)] font-medium">Generating PDF...</p>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0F0A1E]/90 backdrop-blur-md border-b border-[hsl(258_35%_18%)] px-4 py-3">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-700 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">R</span>
            </div>
            <span className="font-bold text-[hsl(260_20%_90%)] text-lg hidden sm:block">Resume Builder</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              data-testid="button-save-draft"
              onClick={handleSaveDraft}
              className="px-3 py-1.5 text-sm text-[hsl(260_15%_70%)] hover:text-[hsl(260_20%_90%)] border border-[hsl(258_35%_25%)] rounded-lg hover:border-[hsl(258_35%_35%)] transition-all duration-200"
            >
              Save Draft
            </button>
            <button
              data-testid="button-download-pdf-header"
              onClick={downloadPdf}
              className="px-4 py-1.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:from-violet-500 hover:to-purple-500 transition-all duration-200 shadow-lg shadow-violet-900/30"
            >
              Download PDF
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden max-w-[1400px] w-full mx-auto">
        <div className="flex-1 flex flex-col min-w-0 lg:w-[45%] lg:max-w-[45%]">
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center gap-1 mb-1">
              {STEPS.map((step, idx) => (
                <div key={step.id} className="flex items-center flex-1">
                  <button
                    data-testid={`step-dot-${step.id}`}
                    onClick={() => goToStep(step.id)}
                    disabled={!visitedSteps.has(step.id) && step.id > currentStep}
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 ${
                      step.id === currentStep
                        ? "bg-[hsl(262_83%_66%)] text-white shadow-lg shadow-violet-900/40"
                        : visitedSteps.has(step.id) && step.id < currentStep
                        ? "bg-[hsl(262_83%_50%)] text-white cursor-pointer hover:bg-[hsl(262_83%_60%)]"
                        : step.id <= currentStep
                        ? "bg-[hsl(262_83%_50%)] text-white cursor-pointer"
                        : "bg-[hsl(258_40%_20%)] text-[hsl(260_15%_50%)] cursor-not-allowed"
                    }`}
                  >
                    {step.id < currentStep && visitedSteps.has(step.id) ? "✓" : step.id}
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-1 transition-colors duration-300 ${
                        step.id < currentStep ? "bg-[hsl(262_83%_55%)]" : "bg-[hsl(258_35%_22%)]"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="text-center mt-1">
              <span className="text-xs text-[hsl(260_15%_55%)]">
                Step {currentStep} of {STEPS.length} —{" "}
                <span className="text-[hsl(262_83%_70%)] font-medium">
                  {STEPS[currentStep - 1].name}
                </span>
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <div className="bg-[hsl(258_50%_11%)] rounded-2xl border border-[hsl(258_35%_20%)] p-5 mb-4">
              {currentStep === 1 && (
                <Step1Personal
                  data={store.data.personal}
                  onChange={(personal) => store.update({ personal })}
                  errors={personalErrors}
                />
              )}
              {currentStep === 2 && (
                <Step2Experience
                  experiences={store.data.experience}
                  onAdd={store.addExperience}
                  onUpdate={store.updateExperience}
                  onRemove={store.removeExperience}
                  errors={expErrors}
                />
              )}
              {currentStep === 3 && (
                <Step3Education
                  education={store.data.education}
                  onAdd={store.addEducation}
                  onUpdate={store.updateEducation}
                  onRemove={store.removeEducation}
                  errors={eduErrors}
                />
              )}
              {currentStep === 4 && (
                <Step4Skills
                  skills={store.data.skills}
                  onChange={(skills) => store.update({ skills })}
                />
              )}
              {currentStep === 5 && (
                <Step5Extras
                  certifications={store.data.certifications}
                  projects={store.data.projects}
                  template={store.data.template}
                  primaryColor={store.data.primaryColor}
                  onAddCert={store.addCertification}
                  onUpdateCert={store.updateCertification}
                  onRemoveCert={store.removeCertification}
                  onAddProject={store.addProject}
                  onUpdateProject={store.updateProject}
                  onRemoveProject={store.removeProject}
                  onTemplateChange={(template: TemplateType) => store.update({ template })}
                  onColorChange={(primaryColor) => store.update({ primaryColor })}
                />
              )}
            </div>

            <div className="flex items-center justify-between">
              <button
                data-testid="button-prev"
                onClick={goPrev}
                disabled={currentStep === 1}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  currentStep === 1
                    ? "bg-[hsl(258_40%_15%)] text-[hsl(260_15%_40%)] cursor-not-allowed"
                    : "bg-[hsl(258_40%_18%)] text-[hsl(260_20%_80%)] hover:bg-[hsl(258_40%_23%)] border border-[hsl(258_35%_28%)]"
                }`}
              >
                ← Previous
              </button>

              {currentStep < STEPS.length ? (
                <button
                  data-testid="button-next"
                  onClick={goNext}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all duration-200 shadow-lg shadow-violet-900/30"
                >
                  Next →
                </button>
              ) : (
                <button
                  data-testid="button-download-pdf-final"
                  onClick={downloadPdf}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all duration-200 shadow-lg shadow-violet-900/30"
                >
                  Download PDF
                </button>
              )}
            </div>
          </div>
        </div>

        <div
          ref={previewContainerRef}
          className="hidden lg:flex flex-col flex-1 bg-[#0A0617] border-l border-[hsl(258_35%_18%)] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[hsl(258_35%_18%)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[hsl(260_15%_55%)] uppercase tracking-wider">
              Live Preview
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[hsl(260_15%_45%)]">
                {store.data.template.charAt(0).toUpperCase() + store.data.template.slice(1)} Template
              </span>
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 flex items-start justify-center">
            <div
              style={{
                transform: `scale(${previewScale})`,
                transformOrigin: "top center",
                width: "794px",
                flexShrink: 0,
              }}
            >
              <ResumePreview data={store.data} />
            </div>
          </div>
        </div>
      </div>

      <button
        data-testid="button-preview-mobile"
        onClick={() => setShowPreviewMobile(true)}
        className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold rounded-full shadow-xl shadow-violet-900/50 hover:from-violet-500 hover:to-purple-500 transition-all"
      >
        Preview Resume
      </button>

      {showPreviewMobile && (
        <div className="fixed inset-0 z-50 bg-[#0A0617] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(258_35%_18%)]">
            <span className="font-semibold text-[hsl(260_20%_90%)]">Preview</span>
            <div className="flex gap-2">
              <button
                onClick={downloadPdf}
                className="px-3 py-1.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-semibold rounded-lg"
              >
                Download PDF
              </button>
              <button
                onClick={() => setShowPreviewMobile(false)}
                className="px-3 py-1.5 bg-[hsl(258_40%_18%)] text-[hsl(260_20%_80%)] text-xs font-medium rounded-lg border border-[hsl(258_35%_28%)]"
              >
                Close
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-3 flex justify-center">
            <div style={{ transform: "scale(0.45)", transformOrigin: "top center", width: "794px", flexShrink: 0 }}>
              <ResumePreview data={store.data} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
