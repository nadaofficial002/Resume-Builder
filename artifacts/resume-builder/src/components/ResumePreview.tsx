import { useRef } from "react";
import type { ResumeData } from "@/types";

interface Props {
  data: ResumeData;
}

function formatDateRange(startDate: string, endDate: string, isPresent: boolean) {
  const fmt = (d: string) => {
    if (!d) return "";
    const [year, month] = d.split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[parseInt(month) - 1]} ${year}`;
  };
  const start = fmt(startDate);
  const end = isPresent ? "Present" : fmt(endDate);
  if (!start && !end) return "";
  if (!start) return end;
  if (!end) return start;
  return `${start} – ${end}`;
}

function BulletList({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim());
  if (!lines.length) return null;
  return (
    <ul style={{ margin: "4px 0 0 0", paddingLeft: "18px" }}>
      {lines.map((line, i) => (
        <li key={i} style={{ marginBottom: "2px", fontSize: "12px", lineHeight: "1.5" }}>
          {line.replace(/^[-•]\s*/, "")}
        </li>
      ))}
    </ul>
  );
}

function ClassicTemplate({ data }: { data: ResumeData }) {
  const { personal, experience, education, skills, certifications, projects } = data;
  const sectionStyle: React.CSSProperties = { marginBottom: "16px" };
  const headingStyle: React.CSSProperties = {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "#111",
    borderBottom: "1.5px solid #333",
    paddingBottom: "3px",
    marginBottom: "10px",
    marginTop: 0,
  };

  return (
    <div
      style={{
        fontFamily: "Georgia, 'Times New Roman', serif",
        color: "#111",
        padding: "40px 44px",
        background: "#fff",
        lineHeight: 1.4,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <div style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "1px", marginBottom: "4px" }}>
          {personal.fullName || "Your Name"}
        </div>
        {personal.title && (
          <div style={{ fontSize: "13px", color: "#555", marginBottom: "8px" }}>
            {personal.title}
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px",
            fontSize: "11px",
            color: "#444",
          }}
        >
          {personal.email && <span>✉ {personal.email}</span>}
          {personal.phone && <span>✆ {personal.phone}</span>}
          {personal.location && <span>⌖ {personal.location}</span>}
          {personal.linkedin && <span>in {personal.linkedin}</span>}
          {personal.website && <span>🌐 {personal.website}</span>}
        </div>
      </div>

      {personal.summary && (
        <div style={sectionStyle}>
          <p style={headingStyle}>Summary</p>
          <p style={{ fontSize: "12px", lineHeight: "1.6", margin: 0 }}>{personal.summary}</p>
        </div>
      )}

      {experience.length > 0 && (
        <div style={sectionStyle}>
          <p style={headingStyle}>Work Experience</p>
          {experience.map((exp) => (
            <div key={exp.id} style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <strong style={{ fontSize: "13px" }}>{exp.company || "Company"}</strong>
                <span style={{ fontSize: "11px", color: "#555" }}>
                  {formatDateRange(exp.startDate, exp.endDate, exp.isPresent)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <em style={{ fontSize: "12px", color: "#333" }}>{exp.jobTitle}</em>
                {exp.location && <span style={{ fontSize: "11px", color: "#666" }}>{exp.location}</span>}
              </div>
              {exp.description && <BulletList text={exp.description} />}
            </div>
          ))}
        </div>
      )}

      {education.length > 0 && (
        <div style={sectionStyle}>
          <p style={headingStyle}>Education</p>
          {education.map((edu) => (
            <div key={edu.id} style={{ marginBottom: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <strong style={{ fontSize: "13px" }}>{edu.institution || "Institution"}</strong>
                <span style={{ fontSize: "11px", color: "#555" }}>
                  {edu.startYear && edu.endYear
                    ? `${edu.startYear} – ${edu.isPresent ? "Present" : edu.endYear}`
                    : edu.startYear || edu.endYear}
                </span>
              </div>
              <div style={{ fontSize: "12px", color: "#444" }}>
                {edu.degree}{edu.field ? `, ${edu.field}` : ""}{edu.gpa ? ` | GPA: ${edu.gpa}` : ""}
              </div>
            </div>
          ))}
        </div>
      )}

      {(skills.technical.length > 0 || skills.soft.length > 0) && (
        <div style={sectionStyle}>
          <p style={headingStyle}>Skills</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {skills.technical.length > 0 && (
              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, marginBottom: "4px", color: "#333" }}>
                  Technical
                </div>
                <div style={{ fontSize: "11px", lineHeight: "1.6" }}>{skills.technical.join(" • ")}</div>
              </div>
            )}
            {skills.soft.length > 0 && (
              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, marginBottom: "4px", color: "#333" }}>
                  Soft Skills
                </div>
                <div style={{ fontSize: "11px", lineHeight: "1.6" }}>{skills.soft.join(" • ")}</div>
              </div>
            )}
          </div>
          {skills.languages.length > 0 && (
            <div style={{ marginTop: "8px" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, marginBottom: "4px", color: "#333" }}>
                Languages
              </div>
              <div style={{ fontSize: "11px" }}>
                {skills.languages.map((l) => `${l.name} (${l.proficiency})`).join(" • ")}
              </div>
            </div>
          )}
        </div>
      )}

      {certifications.length > 0 && (
        <div style={sectionStyle}>
          <p style={headingStyle}>Certifications</p>
          {certifications.map((cert) => (
            <div key={cert.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
              <span style={{ fontSize: "12px" }}>
                <strong>{cert.name}</strong>{cert.issuer ? ` — ${cert.issuer}` : ""}
              </span>
              {cert.year && <span style={{ fontSize: "11px", color: "#555" }}>{cert.year}</span>}
            </div>
          ))}
        </div>
      )}

      {projects.length > 0 && (
        <div style={sectionStyle}>
          <p style={headingStyle}>Projects</p>
          {projects.map((proj) => (
            <div key={proj.id} style={{ marginBottom: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong style={{ fontSize: "12px" }}>{proj.name}</strong>
                {proj.url && <span style={{ fontSize: "11px", color: "#555" }}>{proj.url}</span>}
              </div>
              {proj.description && (
                <p style={{ fontSize: "11px", color: "#444", margin: "2px 0 0 0" }}>{proj.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ModernTemplate({ data }: { data: ResumeData }) {
  const { personal, experience, education, skills, certifications, projects } = data;
  const color = data.primaryColor || "#8B5CF6";

  const sidebarHeading: React.CSSProperties = {
    fontFamily: "Arial, Helvetica, sans-serif",
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.7)",
    marginBottom: "8px",
    marginTop: "16px",
  };

  const mainHeading: React.CSSProperties = {
    fontFamily: "Arial, Helvetica, sans-serif",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.5px",
    textTransform: "uppercase",
    color: color,
    borderBottom: `2px solid ${color}`,
    paddingBottom: "3px",
    marginBottom: "10px",
    marginTop: 0,
  };

  return (
    <div style={{ fontFamily: "Arial, Helvetica, sans-serif", display: "flex", minHeight: "100%", background: "#fff" }}>
      <div
        style={{
          width: "30%",
          background: color,
          padding: "32px 18px",
          color: "#fff",
          flexShrink: 0,
        }}
      >
        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "20px", fontWeight: 700, lineHeight: 1.2, marginBottom: "4px" }}>
            {personal.fullName || "Your Name"}
          </div>
          {personal.title && (
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.8)", marginTop: "4px" }}>
              {personal.title}
            </div>
          )}
        </div>

        <div style={sidebarHeading}>Contact</div>
        <div style={{ fontSize: "11px", lineHeight: "1.8", color: "rgba(255,255,255,0.9)" }}>
          {personal.email && <div>✉ {personal.email}</div>}
          {personal.phone && <div>✆ {personal.phone}</div>}
          {personal.location && <div>⌖ {personal.location}</div>}
          {personal.linkedin && <div>in {personal.linkedin}</div>}
          {personal.website && <div>🌐 {personal.website}</div>}
        </div>

        {skills.technical.length > 0 && (
          <>
            <div style={sidebarHeading}>Technical Skills</div>
            <div style={{ fontSize: "11px", lineHeight: "1.7" }}>
              {skills.technical.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.8)",
                      flexShrink: 0,
                    }}
                  />
                  {s}
                </div>
              ))}
            </div>
          </>
        )}

        {skills.soft.length > 0 && (
          <>
            <div style={sidebarHeading}>Soft Skills</div>
            <div style={{ fontSize: "11px", lineHeight: "1.7" }}>
              {skills.soft.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.8)",
                      flexShrink: 0,
                    }}
                  />
                  {s}
                </div>
              ))}
            </div>
          </>
        )}

        {skills.languages.length > 0 && (
          <>
            <div style={sidebarHeading}>Languages</div>
            <div style={{ fontSize: "11px", lineHeight: "1.8" }}>
              {skills.languages.map((l, i) => (
                <div key={i}>
                  {l.name} <span style={{ opacity: 0.7 }}>({l.proficiency})</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div style={{ flex: 1, padding: "32px 24px", background: "#fff" }}>
        {personal.summary && (
          <div style={{ marginBottom: "18px" }}>
            <p style={mainHeading}>Profile</p>
            <p style={{ fontSize: "12px", lineHeight: "1.6", margin: 0, color: "#333" }}>{personal.summary}</p>
          </div>
        )}

        {experience.length > 0 && (
          <div style={{ marginBottom: "18px" }}>
            <p style={mainHeading}>Experience</p>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <strong style={{ fontSize: "13px", color: "#111" }}>{exp.company || "Company"}</strong>
                  <span style={{ fontSize: "10px", color: "#666" }}>
                    {formatDateRange(exp.startDate, exp.endDate, exp.isPresent)}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "12px", color: color, fontWeight: 600 }}>{exp.jobTitle}</span>
                  {exp.location && <span style={{ fontSize: "10px", color: "#888" }}>{exp.location}</span>}
                </div>
                {exp.description && <BulletList text={exp.description} />}
              </div>
            ))}
          </div>
        )}

        {education.length > 0 && (
          <div style={{ marginBottom: "18px" }}>
            <p style={mainHeading}>Education</p>
            {education.map((edu) => (
              <div key={edu.id} style={{ marginBottom: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong style={{ fontSize: "13px", color: "#111" }}>{edu.institution || "Institution"}</strong>
                  <span style={{ fontSize: "10px", color: "#666" }}>
                    {edu.startYear && edu.endYear
                      ? `${edu.startYear} – ${edu.isPresent ? "Present" : edu.endYear}`
                      : edu.startYear || edu.endYear}
                  </span>
                </div>
                <div style={{ fontSize: "12px", color: "#444" }}>
                  {edu.degree}{edu.field ? `, ${edu.field}` : ""}{edu.gpa ? ` | GPA: ${edu.gpa}` : ""}
                </div>
              </div>
            ))}
          </div>
        )}

        {certifications.length > 0 && (
          <div style={{ marginBottom: "18px" }}>
            <p style={mainHeading}>Certifications</p>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ fontSize: "12px", color: "#333" }}>
                  <strong>{cert.name}</strong>{cert.issuer ? ` — ${cert.issuer}` : ""}
                </span>
                {cert.year && <span style={{ fontSize: "11px", color: "#666" }}>{cert.year}</span>}
              </div>
            ))}
          </div>
        )}

        {projects.length > 0 && (
          <div style={{ marginBottom: "18px" }}>
            <p style={mainHeading}>Projects</p>
            {projects.map((proj) => (
              <div key={proj.id} style={{ marginBottom: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong style={{ fontSize: "12px", color: "#111" }}>{proj.name}</strong>
                  {proj.url && <span style={{ fontSize: "10px", color: "#888" }}>{proj.url}</span>}
                </div>
                {proj.description && (
                  <p style={{ fontSize: "11px", color: "#555", margin: "2px 0 0 0" }}>{proj.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MinimalTemplate({ data }: { data: ResumeData }) {
  const { personal, experience, education, skills, certifications, projects } = data;
  const color = data.primaryColor || "#8B5CF6";

  const sectionHeading: React.CSSProperties = {
    fontFamily: "'Helvetica Neue', Helvetica, system-ui, sans-serif",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "2px",
    color: "#333",
    borderLeft: `3px solid ${color}`,
    paddingLeft: "10px",
    margin: "0 0 12px 0",
  };

  return (
    <div
      style={{
        fontFamily: "'Helvetica Neue', Helvetica, system-ui, sans-serif",
        color: "#222",
        padding: "44px 48px",
        background: "#fff",
        lineHeight: 1.5,
      }}
    >
      <div style={{ marginBottom: "24px" }}>
        <div
          style={{
            fontSize: "30px",
            fontWeight: 300,
            color: "#111",
            letterSpacing: "-0.5px",
            marginBottom: "4px",
          }}
        >
          {personal.fullName || "Your Name"}
        </div>
        {personal.title && (
          <div style={{ fontSize: "14px", color: "#666", marginBottom: "10px" }}>{personal.title}</div>
        )}
        <div
          style={{
            fontSize: "11px",
            color: "#777",
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
          {personal.linkedin && <span>{personal.linkedin}</span>}
          {personal.website && <span>{personal.website}</span>}
        </div>
      </div>

      {personal.summary && (
        <div style={{ marginBottom: "20px" }}>
          <p style={sectionHeading}>Summary</p>
          <p style={{ fontSize: "12px", lineHeight: "1.7", margin: 0, color: "#444" }}>{personal.summary}</p>
        </div>
      )}

      {experience.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <p style={sectionHeading}>Experience</p>
          {experience.map((exp) => (
            <div key={exp.id} style={{ marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div>
                  <strong style={{ fontSize: "13px" }}>{exp.jobTitle}</strong>
                  <span style={{ fontSize: "12px", color: "#555", marginLeft: "8px" }}>
                    {exp.company}{exp.location ? `, ${exp.location}` : ""}
                  </span>
                </div>
                <span style={{ fontSize: "11px", color: "#888", whiteSpace: "nowrap" }}>
                  {formatDateRange(exp.startDate, exp.endDate, exp.isPresent)}
                </span>
              </div>
              {exp.description && (
                <div style={{ marginTop: "4px" }}>
                  <BulletList text={exp.description} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {education.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <p style={sectionHeading}>Education</p>
          {education.map((edu) => (
            <div key={edu.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <div>
                <strong style={{ fontSize: "13px" }}>{edu.institution}</strong>
                <div style={{ fontSize: "12px", color: "#555" }}>
                  {edu.degree}{edu.field ? `, ${edu.field}` : ""}{edu.gpa ? ` — GPA ${edu.gpa}` : ""}
                </div>
              </div>
              <span style={{ fontSize: "11px", color: "#888" }}>
                {edu.startYear && edu.endYear
                  ? `${edu.startYear} – ${edu.isPresent ? "Present" : edu.endYear}`
                  : edu.startYear || edu.endYear}
              </span>
            </div>
          ))}
        </div>
      )}

      {(skills.technical.length > 0 || skills.soft.length > 0) && (
        <div style={{ marginBottom: "20px" }}>
          <p style={sectionHeading}>Skills</p>
          {skills.technical.length > 0 && (
            <div style={{ marginBottom: "6px" }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#444" }}>Technical: </span>
              <span style={{ fontSize: "11px", color: "#555" }}>{skills.technical.join(", ")}</span>
            </div>
          )}
          {skills.soft.length > 0 && (
            <div style={{ marginBottom: "6px" }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#444" }}>Soft: </span>
              <span style={{ fontSize: "11px", color: "#555" }}>{skills.soft.join(", ")}</span>
            </div>
          )}
          {skills.languages.length > 0 && (
            <div>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#444" }}>Languages: </span>
              <span style={{ fontSize: "11px", color: "#555" }}>
                {skills.languages.map((l) => `${l.name} (${l.proficiency})`).join(", ")}
              </span>
            </div>
          )}
        </div>
      )}

      {certifications.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <p style={sectionHeading}>Certifications</p>
          {certifications.map((cert) => (
            <div key={cert.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
              <span style={{ fontSize: "12px" }}>
                {cert.name}{cert.issuer ? ` — ${cert.issuer}` : ""}
              </span>
              {cert.year && <span style={{ fontSize: "11px", color: "#888" }}>{cert.year}</span>}
            </div>
          ))}
        </div>
      )}

      {projects.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <p style={sectionHeading}>Projects</p>
          {projects.map((proj) => (
            <div key={proj.id} style={{ marginBottom: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong style={{ fontSize: "12px" }}>{proj.name}</strong>
                {proj.url && <span style={{ fontSize: "11px", color: "#888" }}>{proj.url}</span>}
              </div>
              {proj.description && (
                <p style={{ fontSize: "11px", color: "#555", margin: "2px 0 0 0" }}>{proj.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ResumePreview({ data }: Props) {
  const previewRef = useRef<HTMLDivElement>(null);

  return (
    <div
      id="resume-preview"
      ref={previewRef}
      style={{
        width: "794px",
        minHeight: "1123px",
        background: "#fff",
        boxShadow: "0 4px 40px rgba(0,0,0,0.5)",
        borderRadius: "2px",
        overflow: "hidden",
        transformOrigin: "top center",
      }}
    >
      {data.template === "classic" && <ClassicTemplate data={data} />}
      {data.template === "modern" && <ModernTemplate data={data} />}
      {data.template === "minimal" && <MinimalTemplate data={data} />}
    </div>
  );
}
