
import useTheme from "./hooks/useTheme.js";
import PortScene from "./components/PortScene.jsx";
import { profile } from "./data/profile.js";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <span className="brand">{profile.name}</span>

          <nav aria-label="Links">
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>

            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>

            <a href={`mailto:${profile.email}`}>
              Email
            </a>

            <button
              className="theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${next} mode`}
            >
              {next === "dark" ? "Dark mode" : "Light mode"}
            </button>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <h1>Hi, I'm Rudra Ankur.</h1>

          <p className="lead">
            Building with code, exploring AI, and turning ideas into practical
            solutions. Passionate about technology, automation, and creating
            things that make a difference. Pick a container and the crane will
            bring it to the dock.
          </p>
        </section>

        <PortScene />
      </main>

      <footer className="footer">
        <div className="wrap">
          {new Date().getFullYear()} {profile.name}
        </div>
      </footer>
    </>
  );
}
