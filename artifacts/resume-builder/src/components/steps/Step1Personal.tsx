import { useState } from "react";
import type { PersonalInfo } from "@/types";

interface Props {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
  errors: Partial<Record<keyof PersonalInfo, string>>;
}

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-[hsl(258_40%_15%)] border border-[hsl(258_35%_25%)] text-[hsl(260_20%_90%)] text-sm placeholder:text-[hsl(260_15%_45%)] focus:outline-none focus:ring-2 focus:ring-[hsl(262_83%_66%)] transition-all duration-200";

const labelClass = "block text-xs font-semibold text-[hsl(260_15%_65%)] uppercase tracking-wide mb-1";

export default function Step1Personal({ data, onChange, errors }: Props) {
  const [shakeFields, setShakeFields] = useState<string[]>([]);

  const update = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const fieldClass = (field: keyof PersonalInfo) =>
    `${inputClass} ${errors[field] ? "border-red-500 ring-1 ring-red-500" : ""} ${shakeFields.includes(field) ? "shake" : ""}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Full Name *</label>
          <input
            data-testid="input-fullName"
            className={fieldClass("fullName")}
            value={data.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            placeholder="Alex Johnson"
          />
          {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
        </div>
        <div>
          <label className={labelClass}>Professional Title *</label>
          <input
            data-testid="input-title"
            className={fieldClass("title")}
            value={data.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="Senior Software Engineer"
          />
          {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Email *</label>
          <input
            data-testid="input-email"
            type="email"
            className={fieldClass("email")}
            value={data.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="alex@email.com"
          />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className={labelClass}>Phone *</label>
          <input
            data-testid="input-phone"
            className={fieldClass("phone")}
            value={data.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+1 (555) 123-4567"
          />
          {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Location *</label>
          <input
            data-testid="input-location"
            className={fieldClass("location")}
            value={data.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="San Francisco, CA"
          />
          {errors.location && <p className="text-red-400 text-xs mt-1">{errors.location}</p>}
        </div>
        <div>
          <label className={labelClass}>LinkedIn URL</label>
          <input
            data-testid="input-linkedin"
            className={inputClass}
            value={data.linkedin}
            onChange={(e) => update("linkedin", e.target.value)}
            placeholder="linkedin.com/in/yourname"
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Personal Website / Portfolio</label>
        <input
          data-testid="input-website"
          className={inputClass}
          value={data.website}
          onChange={(e) => update("website", e.target.value)}
          placeholder="yourwebsite.com"
        />
      </div>

      <div>
        <label className={labelClass}>Professional Summary</label>
        <textarea
          data-testid="textarea-summary"
          className={`${inputClass} resize-none`}
          rows={3}
          value={data.summary}
          onChange={(e) => update("summary", e.target.value)}
          placeholder="Brief professional summary highlighting your key achievements and strengths..."
        />
      </div>
    </div>
  );
}
