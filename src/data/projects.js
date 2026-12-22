// Each project is one object. Pages build their cards from this list with map().
export const projects = [
  {
    id: "ats-resume-analyser",
    title: "ATS Resume Analyser",
    category: "Python",
    tags: ["Python", "Streamlit", "MySQL", "scikit-learn"],
    description:
      "Reads PDF and DOCX resumes and gives an explainable ATS score out of 100. It matches a resume against a job description, lists missing skills, and detects whether the resume is for BPO or tech roles. Every analysis is saved to MySQL.",
    github: "https://github.com/Rudra-Ankur/ATS-AI-Resume-Analyser.-",
    live: "https://rudraankur7-ats-resume-analyser.streamlit.app/",
  },
  {
    id: "kmap-minimizer",
    title: "K-Map Logic Minimizer",
    category: "JavaScript",
    tags: ["JavaScript", "Digital logic"],
    description:
      "An interactive tool that simplifies Boolean expressions using Karnaugh Maps, built to practise Boolean algebra and digital logic design.",
    github: "https://github.com/Rudra-Ankur/K-Map-Based-Logic-minimizer", // TODO: replace with the repo link
  },
  {
  id: "setu-care",
  title: "Setu Care – Community Healthcare Platform",
  category: "Healthcare Technology",
  tags: [
    "Python",
    "Flask",
    "JavaScript",
    "AI Integration",
    "PWA",
    "SQLite",
    "MySQL"
  ],
  description:
    "Setu Care is an AI-assisted, offline-first community healthcare platform designed to connect patients with ASHA workers, particularly in rural communities. It features multilingual symptom reporting, intelligent urgency assessment, emergency prioritization, patient referral management, and follow-up tracking. Built using Python, Flask, JavaScript, and SQLite/MySQL, it leverages Progressive Web App technology to improve healthcare accessibility and coordination.",
  github: "https://github.com/Rudra-Ankur/setu-care",
  },
];
