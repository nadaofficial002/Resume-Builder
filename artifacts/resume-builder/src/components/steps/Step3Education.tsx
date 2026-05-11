import { useState } from "react";
import type { Education } from "@/types";

interface Props {
  education: Education[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Education>) => void;
  onRemove: (id: string) => void;
  errors: Record<string, Record<string, string>>;
}

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-[hsl(258_40%_13%)] border border-[hsl(258_35%_23%)] text-[hsl(260_20%_90%)] text-sm placeholder:text-[hsl(260_15%_40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(262_83%_66%)] transition-all duration-200";

const labelClass = "block text-xs font-semibold text-[hsl(260_15%_65%)] uppercase tracking-wide mb-1";

function EducationBlock({
  edu,
  onUpdate,
  onRemove,
  errors,
}: {
  edu: Education;
  onUpdate: (patch: Partial<Education>) => void;
  onRemove: () => void;
  errors: Record<string, string>;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const summary =
    edu.institution && edu.degree
      ? `${edu.institution} · ${edu.degree}`
      : edu.institution || "New Education";

  const fieldClass = (field: string) =>
    `${inputClass} ${errors[field] ? "border-red-500 ring-1 ring-red-500" : ""}`;

  return (
    <div className="border border-[hsl(258_35%_22%)] rounded-xl bg-[hsl(258_50%_10%)] overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[hsl(258_40%_13%)] transition-colors"
        onClick={() => setCollapsed(!collapsed)}
      >
        <span className="text-sm font-medium text-[hsl(260_20%_85%)]">{summary}</span>
        <div className="flex items-center gap-2">
          {confirmDelete ? (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                className="text-xs px-2 py-1 bg-red-600/90 text-white rounded hover:bg-red-500 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setConfirmDelete(false); }}
                className="text-xs px-2 py-1 bg-[hsl(258_40%_20%)] text-[hsl(260_20%_80%)] rounded transition-colors"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
              className="text-[hsl(260_15%_50%)] hover:text-red-400 transition-colors text-base"
            >
              🗑
            </button>
          )}
          <span className="text-[hsl(260_15%_50%)] text-xs">{collapsed ? "▶" : "▼"}</span>
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4 pt-1 space-y-3">
          <div>
            <label className={labelClass}>Institution Name *</label>
            <input
              data-testid={`input-institution-${edu.id}`}
              className={fieldClass("institution")}
              value={edu.institution}
              onChange={(e) => onUpdate({ institution: e.target.value })}
              placeholder="University of California, Berkeley"
            />
            {errors.institution && <p className="text-red-400 text-xs mt-1">{errors.institution}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Degree / Certificate *</label>
              <input
                data-testid={`input-degree-${edu.id}`}
                className={fieldClass("degree")}
                value={edu.degree}
                onChange={(e) => onUpdate({ degree: e.target.value })}
                placeholder="Bachelor of Science"
              />
              {errors.degree && <p className="text-red-400 text-xs mt-1">{errors.degree}</p>}
            </div>
            <div>
              <label className={labelClass}>Field of Study</label>
              <input
                data-testid={`input-field-${edu.id}`}
                className={inputClass}
                value={edu.field}
                onChange={(e) => onUpdate({ field: e.target.value })}
                placeholder="Computer Science"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Start Year</label>
              <input
                data-testid={`input-startYear-${edu.id}`}
                className={inputClass}
                value={edu.startYear}
                onChange={(e) => onUpdate({ startYear: e.target.value })}
                placeholder="2017"
                maxLength={4}
              />
            </div>
            <div>
              <label className={labelClass}>End Year</label>
              <input
                data-testid={`input-endYear-${edu.id}`}
                className={`${inputClass} ${edu.isPresent ? "opacity-40" : ""}`}
                value={edu.endYear}
                onChange={(e) => onUpdate({ endYear: e.target.value })}
                placeholder="2021"
                maxLength={4}
                disabled={edu.isPresent}
              />
            </div>
            <div className="flex flex-col justify-end pb-2 gap-1">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-[hsl(260_20%_80%)]">
                <input
                  type="checkbox"
                  checked={edu.isPresent}
                  onChange={(e) => onUpdate({ isPresent: e.target.checked })}
                  className="w-4 h-4 accent-[hsl(262_83%_66%)]"
                />
                Present
              </label>
            </div>
          </div>

          <div>
            <label className={labelClass}>GPA (optional)</label>
            <input
              data-testid={`input-gpa-${edu.id}`}
              className={inputClass}
              value={edu.gpa}
              onChange={(e) => onUpdate({ gpa: e.target.value })}
              placeholder="3.8"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function Step3Education({ education, onAdd, onUpdate, onRemove, errors }: Props) {
  return (
    <div className="space-y-4">
      {education.map((edu) => (
        <EducationBlock
          key={edu.id}
          edu={edu}
          onUpdate={(patch) => onUpdate(edu.id, patch)}
          onRemove={() => onRemove(edu.id)}
          errors={errors[edu.id] || {}}
        />
      ))}

      {education.length < 4 && (
        <button
          data-testid="button-add-education"
          onClick={onAdd}
          className="w-full py-3 rounded-xl border-2 border-dashed border-[hsl(258_35%_28%)] text-[hsl(262_83%_70%)] text-sm font-medium hover:border-[hsl(262_83%_66%)] hover:bg-[hsl(262_83%_66%/0.05)] transition-all duration-200"
        >
          + Add Education
        </button>
      )}

      {education.length === 0 && (
        <p className="text-center text-[hsl(260_15%_50%)] text-sm py-4">
          No education added yet. Click above to add your first entry.
        </p>
      )}
    </div>
  );
}
