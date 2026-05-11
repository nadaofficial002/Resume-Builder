import type { WorkExperience } from "@/types";

interface Props {
  experiences: WorkExperience[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<WorkExperience>) => void;
  onRemove: (id: string) => void;
  errors: Record<string, Record<string, string>>;
}

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-[hsl(258_40%_13%)] border border-[hsl(258_35%_23%)] text-[hsl(260_20%_90%)] text-sm placeholder:text-[hsl(260_15%_40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(262_83%_66%)] transition-all duration-200";

const labelClass = "block text-xs font-semibold text-[hsl(260_15%_65%)] uppercase tracking-wide mb-1";

function ExperienceBlock({
  exp,
  onUpdate,
  onRemove,
  errors,
}: {
  exp: WorkExperience;
  onUpdate: (patch: Partial<WorkExperience>) => void;
  onRemove: () => void;
  errors: Record<string, string>;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fieldClass = (field: string) =>
    `${inputClass} ${errors[field] ? "border-red-500 ring-1 ring-red-500" : ""}`;

  const summary =
    exp.company && exp.jobTitle
      ? `${exp.company} · ${exp.jobTitle}${exp.startDate ? ` · ${exp.startDate.split("-")[0]}` : ""}`
      : "New Experience";

  return (
    <div className="border border-[hsl(258_35%_22%)] rounded-xl bg-[hsl(258_50%_10%)] overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[hsl(258_40%_13%)] transition-colors"
        onClick={() => onUpdate({ collapsed: !exp.collapsed })}
      >
        <div className="flex items-center gap-3">
          <span className="text-[hsl(260_15%_50%)] text-sm cursor-grab select-none">⠿</span>
          <span className="text-sm font-medium text-[hsl(260_20%_85%)]">{summary}</span>
        </div>
        <div className="flex items-center gap-2">
          {confirmDelete ? (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
                className="text-xs px-2 py-1 bg-red-600/90 text-white rounded hover:bg-red-500 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDelete(false);
                }}
                className="text-xs px-2 py-1 bg-[hsl(258_40%_20%)] text-[hsl(260_20%_80%)] rounded hover:bg-[hsl(258_40%_25%)] transition-colors"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDelete(true);
              }}
              className="text-[hsl(260_15%_50%)] hover:text-red-400 transition-colors text-base"
              title="Delete"
            >
              🗑
            </button>
          )}
          <span className="text-[hsl(260_15%_50%)] text-xs">{exp.collapsed ? "▶" : "▼"}</span>
        </div>
      </div>

      {!exp.collapsed && (
        <div className="px-4 pb-4 pt-1 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Company Name *</label>
              <input
                data-testid={`input-company-${exp.id}`}
                className={fieldClass("company")}
                value={exp.company}
                onChange={(e) => onUpdate({ company: e.target.value })}
                placeholder="TechCorp Inc."
              />
              {errors.company && <p className="text-red-400 text-xs mt-1">{errors.company}</p>}
            </div>
            <div>
              <label className={labelClass}>Job Title *</label>
              <input
                data-testid={`input-jobTitle-${exp.id}`}
                className={fieldClass("jobTitle")}
                value={exp.jobTitle}
                onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                placeholder="Senior Engineer"
              />
              {errors.jobTitle && <p className="text-red-400 text-xs mt-1">{errors.jobTitle}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Start Date *</label>
              <input
                data-testid={`input-startDate-${exp.id}`}
                type="month"
                className={fieldClass("startDate")}
                value={exp.startDate}
                onChange={(e) => onUpdate({ startDate: e.target.value })}
              />
              {errors.startDate && <p className="text-red-400 text-xs mt-1">{errors.startDate}</p>}
            </div>
            <div>
              <label className={labelClass}>End Date</label>
              <input
                data-testid={`input-endDate-${exp.id}`}
                type="month"
                className={`${inputClass} ${exp.isPresent ? "opacity-40" : ""}`}
                value={exp.endDate}
                onChange={(e) => onUpdate({ endDate: e.target.value })}
                disabled={exp.isPresent}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-[hsl(260_20%_80%)]">
                <input
                  data-testid={`checkbox-present-${exp.id}`}
                  type="checkbox"
                  checked={exp.isPresent}
                  onChange={(e) => onUpdate({ isPresent: e.target.checked })}
                  className="w-4 h-4 accent-[hsl(262_83%_66%)]"
                />
                Present
              </label>
            </div>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input
              data-testid={`input-expLocation-${exp.id}`}
              className={inputClass}
              value={exp.location}
              onChange={(e) => onUpdate({ location: e.target.value })}
              placeholder="San Francisco, CA"
            />
          </div>

          <div>
            <label className={labelClass}>Description (one bullet per line)</label>
            <textarea
              data-testid={`textarea-description-${exp.id}`}
              className={`${inputClass} resize-none`}
              rows={4}
              value={exp.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Led development of...&#10;Managed team of...&#10;Increased performance by..."
            />
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";

export default function Step2Experience({ experiences, onAdd, onUpdate, onRemove, errors }: Props) {
  return (
    <div className="space-y-4">
      {experiences.map((exp) => (
        <ExperienceBlock
          key={exp.id}
          exp={exp}
          onUpdate={(patch) => onUpdate(exp.id, patch)}
          onRemove={() => onRemove(exp.id)}
          errors={errors[exp.id] || {}}
        />
      ))}

      {experiences.length < 5 && (
        <button
          data-testid="button-add-experience"
          onClick={onAdd}
          className="w-full py-3 rounded-xl border-2 border-dashed border-[hsl(258_35%_28%)] text-[hsl(262_83%_70%)] text-sm font-medium hover:border-[hsl(262_83%_66%)] hover:bg-[hsl(262_83%_66%/0.05)] transition-all duration-200"
        >
          + Add Experience
        </button>
      )}

      {experiences.length === 0 && (
        <p className="text-center text-[hsl(260_15%_50%)] text-sm py-4">
          No experience added yet. Click above to add your first role.
        </p>
      )}
    </div>
  );
}
