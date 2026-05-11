import { useState, useRef } from "react";
import type { Skills, Language } from "@/types";

interface Props {
  skills: Skills;
  onChange: (skills: Skills) => void;
}

const PROFICIENCY_OPTIONS: Language["proficiency"][] = ["Basic", "Conversational", "Fluent", "Native"];

const inputClass =
  "flex-1 px-3 py-2 rounded-lg bg-[hsl(258_40%_13%)] border border-[hsl(258_35%_23%)] text-[hsl(260_20%_90%)] text-sm placeholder:text-[hsl(260_15%_40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(262_83%_66%)] transition-all duration-200";

const labelClass = "block text-sm font-semibold text-[hsl(260_20%_85%)] mb-2";

function TagInput({
  tags,
  onChange,
  placeholder,
  testId,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  testId: string;
}) {
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (val: string) => {
    const trimmed = val.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInputVal("");
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === "Backspace" && !inputVal && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  return (
    <div
      className="min-h-[44px] flex flex-wrap gap-2 p-2 rounded-lg bg-[hsl(258_40%_13%)] border border-[hsl(258_35%_23%)] cursor-text focus-within:ring-2 focus-within:ring-[hsl(262_83%_66%)] transition-all"
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1 px-2 py-0.5 bg-[hsl(262_83%_66%/0.2)] text-[hsl(262_83%_80%)] text-xs rounded-full border border-[hsl(262_83%_66%/0.3)]"
        >
          {tag}
          <button
            onClick={() => removeTag(i)}
            className="text-[hsl(262_83%_80%)] hover:text-white transition-colors leading-none"
          >
            ×
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        data-testid={testId}
        className="flex-1 min-w-[120px] bg-transparent text-sm text-[hsl(260_20%_90%)] placeholder:text-[hsl(260_15%_40%)] outline-none"
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => { if (inputVal.trim()) addTag(inputVal); }}
        placeholder={tags.length === 0 ? placeholder : ""}
      />
    </div>
  );
}

function LanguageInput({
  languages,
  onChange,
}: {
  languages: Language[];
  onChange: (langs: Language[]) => void;
}) {
  const [name, setName] = useState("");
  const [proficiency, setProficiency] = useState<Language["proficiency"]>("Fluent");

  const addLanguage = () => {
    if (!name.trim()) return;
    if (!languages.find((l) => l.name.toLowerCase() === name.trim().toLowerCase())) {
      onChange([...languages, { name: name.trim(), proficiency }]);
    }
    setName("");
  };

  const remove = (index: number) => {
    onChange(languages.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="flex gap-2 mb-3">
        <input
          data-testid="input-language-name"
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLanguage(); } }}
          placeholder="e.g. Spanish"
        />
        <select
          data-testid="select-proficiency"
          className="px-3 py-2 rounded-lg bg-[hsl(258_40%_13%)] border border-[hsl(258_35%_23%)] text-[hsl(260_20%_90%)] text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(262_83%_66%)] transition-all"
          value={proficiency}
          onChange={(e) => setProficiency(e.target.value as Language["proficiency"])}
        >
          {PROFICIENCY_OPTIONS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <button
          data-testid="button-add-language"
          onClick={addLanguage}
          className="px-4 py-2 bg-[hsl(262_83%_66%)] text-white text-sm font-medium rounded-lg hover:bg-[hsl(262_83%_60%)] transition-colors whitespace-nowrap"
        >
          Add
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {languages.map((lang, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 px-3 py-1 bg-[hsl(258_40%_18%)] text-[hsl(260_20%_85%)] text-sm rounded-full border border-[hsl(258_35%_28%)]"
          >
            <span>{lang.name}</span>
            <span className="text-xs text-[hsl(260_15%_55%)]">{lang.proficiency}</span>
            <button
              onClick={() => remove(i)}
              className="text-[hsl(260_15%_55%)] hover:text-red-400 transition-colors"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Step4Skills({ skills, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <label className={labelClass}>Technical Skills</label>
        <p className="text-xs text-[hsl(260_15%_50%)] mb-2">Type a skill and press Enter or comma to add</p>
        <TagInput
          tags={skills.technical}
          onChange={(technical) => onChange({ ...skills, technical })}
          placeholder="e.g. TypeScript, React, Node.js..."
          testId="input-technical-skills"
        />
      </div>

      <div>
        <label className={labelClass}>Soft Skills</label>
        <p className="text-xs text-[hsl(260_15%_50%)] mb-2">Type a skill and press Enter or comma to add</p>
        <TagInput
          tags={skills.soft}
          onChange={(soft) => onChange({ ...skills, soft })}
          placeholder="e.g. Leadership, Communication..."
          testId="input-soft-skills"
        />
      </div>

      <div>
        <label className={labelClass}>Languages</label>
        <p className="text-xs text-[hsl(260_15%_50%)] mb-2">Add languages with proficiency level</p>
        <LanguageInput
          languages={skills.languages}
          onChange={(languages) => onChange({ ...skills, languages })}
        />
      </div>
    </div>
  );
}
