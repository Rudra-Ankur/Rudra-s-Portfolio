import ProjectCard from "./ProjectCard.jsx";
import ContactForm from "./ContactForm.jsx";
import { CONTAINERS } from "../crane/craneMath.js";
import { about } from "../data/about.js";
import { profile, skills } from "../data/profile.js";
import { projects } from "../data/projects.js";

// What is "inside" the opened container. `id` is null while nothing is at the dock.
export default function InfoPanel({ id }) {
  const meta = CONTAINERS.find((c) => c.id === id);

  if (!meta) {
    return (
      <section className="panel idle">
        <p>Nothing at the dock yet. Click a container and the crane will bring it over.</p>
      </section>
    );
  }

  return (
    <section className="panel" key={id} style={{ "--c": meta.color }} aria-label={meta.title}>
      <h2>{meta.title}</h2>

      {id === "about" && (
        <>
          <p>{about.intro}</p>
          <dl className="facts">
            {about.facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="actions">
            <a className="btn primary" href={profile.resume} download>Download resume</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </>
      )}

      {id === "projects" && (
        <div className="grid">
          {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}

      {id === "skills" && (
        <dl className="facts">
          {skills.map((s) => (
            <div key={s.group}><dt>{s.group}</dt><dd>{s.items.join(", ")}</dd></div>
          ))}
        </dl>
      )}

      {id === "contact" && <ContactForm />}
    </section>
  );
}
