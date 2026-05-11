import type { Certification, Project, TemplateType } from "@/types";

interface Props {
  certifications: Certification[];
  projects: Project[];
  template: TemplateType;
  primaryColor: string;
  onAddCert: () => void;
  onUpdateCert: (id: string, patch: Partial<Certification>) => void;
  onRemoveCert: (id: string) => void;
  onAddProject: () => void;
  onUpdateProject: (id: string, patch: Partial<Project>) => void;
  onRemoveProject: (id: string) => void;
  onTemplateChange: (t: TemplateType) => void;
  onColorChange: (c: string) => void;
}

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-[hsl(258_40%_13%)] border border-[hsl(258_35%_23%)] text-[hsl(260_20%_90%)] text-sm placeholder:text-[hsl(260_15%_40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(262_83%_66%)] transition-all duration-200";

const labelClass = "block text-xs font-semibold text-[hsl(260_15%_65%)] uppercase tracking-wide mb-1";

const sectionLabelClass = "text-sm font-semibold text-[hsl(260_20%_85%)] mb-3";

const COLOR_SWATCHES = [
  { label: "Purple", value: "#8B5CF6" },
  { label: "Blue", value: "#3B82F6" },
  { label: "Teal", value: "#14B8A6" },
  { label: "Green", value: "#22C55E" },
  { label: "Red", value: "#EF4444" },
  { label: "Orange", value: "#F97316" },
  { label: "Pink", value: "#EC4899" },
  { label: "Dark", value: "#374151" },
];

const TEMPLATE_OPTIONS: { id: TemplateType; label: string; desc: string }[] = [
  { id: "classic", label: "Classic", desc: "Clean B&W serif" },
  { id: "modern", label: "Modern", desc: "Color sidebar" },
  { id: "minimal", label: "Minimal", desc: "Ultra clean" },
];

export default function Step5Extras({
  certifications,
  projects,
  template,
  primaryColor,
  onAddCert,
  onUpdateCert,
  onRemoveCert,
  onAddProject,
  onUpdateProject,
  onRemoveProject,
  onTemplateChange,
  onColorChange,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <p className={sectionLabelClass}>Template</p>
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATE_OPTIONS.map((t) => (
            <button
              key={t.id}
              data-testid={`button-template-${t.id}`}
              onClick={() => onTemplateChange(t.id)}
              className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                template === t.id
                  ? "border-[hsl(262_83%_66%)] bg-[hsl(262_83%_66%/0.1)]"
                  : "border-[hsl(258_35%_22%)] bg-[hsl(258_50%_10%)] hover:border-[hsl(258_35%_35%)]"
              }`}
            >
              <div
                className="w-full h-16 rounded-lg mb-2 overflow-hidden border border-[hsl(258_35%_22%)]"
                style={{ background: t.id === "modern" ? primaryColor : "#fff" }}
              >
                {t.id === "classic" && (
                  <div className="p-1.5">
                    <div className="h-1.5 bg-gray-800 rounded w-3/4 mx-auto mb-1" />
                    <div className="h-px bg-gray-400 mb-1" />
                    <div className="h-1 bg-gray-300 rounded w-full mb-0.5" />
                    <div className="h-1 bg-gray-300 rounded w-5/6" />
                  </div>
                )}
                {t.id === "modern" && (
                  <div className="flex h-full">
                    <div className="w-1/3 h-full" style={{ background: primaryColor }} />
                    <div className="flex-1 p-1.5">
                      <div className="h-1 bg-gray-300 rounded mb-1" />
                      <div className="h-1 bg-gray-300 rounded w-4/5 mb-1" />
                      <div className="h-1 bg-gray-200 rounded w-3/5" />
                    </div>
                  </div>
                )}
                {t.id === "minimal" && (
                  <div className="p-1.5">
                    <div className="h-2 bg-gray-700 rounded w-1/2 mb-1" />
                    <div className="h-px bg-gray-200 mb-1.5" />
                    <div className="h-1 bg-gray-200 rounded w-full mb-0.5" />
                    <div className="h-1 bg-gray-200 rounded w-4/5" />
                  </div>
                )}
              </div>
              <div className="font-semibold text-[hsl(260_20%_90%)] text-sm">{t.label}</div>
              <div className="text-xs text-[hsl(260_15%_55%)]">{t.desc}</div>
              {template === t.id && (
                <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[hsl(262_83%_66%)] flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {template !== "classic" && (
        <div>
          <p className={sectionLabelClass}>Accent Color</p>
          <div className="flex gap-3 flex-wrap">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch.value}
                data-testid={`button-color-${swatch.label.toLowerCase()}`}
                onClick={() => onColorChange(swatch.value)}
                title={swatch.label}
                className={`w-8 h-8 rounded-full transition-all duration-150 ${
                  primaryColor === swatch.value
                    ? "ring-2 ring-offset-2 ring-offset-[hsl(258_50%_10%)] ring-white scale-110"
                    : "hover:scale-105"
                }`}
                style={{ background: swatch.value }}
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <p className={sectionLabelClass}>Certifications</p>
        <div className="space-y-3">
          {certifications.map((cert) => (
            <div key={cert.id} className="flex gap-2 items-start">
              <div className="grid grid-cols-3 gap-2 flex-1">
                <input
                  data-testid={`input-cert-name-${cert.id}`}
                  className={inputClass}
                  value={cert.name}
                  onChange={(e) => onUpdateCert(cert.id, { name: e.target.value })}
                  placeholder="AWS Certified..."
                />
                <input
                  data-testid={`input-cert-issuer-${cert.id}`}
                  className={inputClass}
                  value={cert.issuer}
                  onChange={(e) => onUpdateCert(cert.id, { issuer: e.target.value })}
                  placeholder="Issuer (e.g. Amazon)"
                />
                <input
                  data-testid={`input-cert-year-${cert.id}`}
                  className={inputClass}
                  value={cert.year}
                  onChange={(e) => onUpdateCert(cert.id, { year: e.target.value })}
                  placeholder="Year"
                  maxLength={4}
                />
              </div>
              <button
                onClick={() => onRemoveCert(cert.id)}
                className="text-[hsl(260_15%_50%)] hover:text-red-400 transition-colors mt-2 text-lg"
              >
                ×
              </button>
            </div>
          ))}
          <button
            data-testid="button-add-certification"
            onClick={onAddCert}
            className="w-full py-2 rounded-xl border-2 border-dashed border-[hsl(258_35%_28%)] text-[hsl(262_83%_70%)] text-sm font-medium hover:border-[hsl(262_83%_66%)] hover:bg-[hsl(262_83%_66%/0.05)] transition-all duration-200"
          >
            + Add Certification
          </button>
        </div>
      </div>

      <div>
        <p className={sectionLabelClass}>Projects</p>
        <div className="space-y-3">
          {projects.map((proj) => (
            <div key={proj.id} className="flex gap-2 items-start">
              <div className="space-y-2 flex-1">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    data-testid={`input-project-name-${proj.id}`}
                    className={inputClass}
                    value={proj.name}
                    onChange={(e) => onUpdateProject(proj.id, { name: e.target.value })}
                    placeholder="Project name"
                  />
                  <input
                    data-testid={`input-project-url-${proj.id}`}
                    className={inputClass}
                    value={proj.url}
                    onChange={(e) => onUpdateProject(proj.id, { url: e.target.value })}
                    placeholder="URL (optional)"
                  />
                </div>
                <input
                  data-testid={`input-project-desc-${proj.id}`}
                  className={inputClass}
                  value={proj.description}
                  onChange={(e) => onUpdateProject(proj.id, { description: e.target.value })}
                  placeholder="Short description..."
                />
              </div>
              <button
                onClick={() => onRemoveProject(proj.id)}
                className="text-[hsl(260_15%_50%)] hover:text-red-400 transition-colors mt-2 text-lg"
              >
                ×
              </button>
            </div>
          ))}
          <button
            data-testid="button-add-project"
            onClick={onAddProject}
            className="w-full py-2 rounded-xl border-2 border-dashed border-[hsl(258_35%_28%)] text-[hsl(262_83%_70%)] text-sm font-medium hover:border-[hsl(262_83%_66%)] hover:bg-[hsl(262_83%_66%/0.05)] transition-all duration-200"
          >
            + Add Project
          </button>
        </div>
      </div>
    </div>
  );
}
