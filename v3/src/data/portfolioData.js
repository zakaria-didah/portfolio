export const portfolioData = {
  hero: {
    name: "Zakaria Didah",
    roles: ["Full-Stack Developer", "Low-Level Systems", "DevOps Enthusiast"],
    intro: "1337 Coding School student specializing in low-level systems, DevOps, and building secure, scalable applications. Passionate about AI solutions and cybersecurity.",
    socials: {
      github: "https://github.com/zakaria-didah",
      linkedin: "https://linkedin.com/in/zakaria-didah", // Assuming linkedin based on CV
      email: "zakariadidah@gmail.com"
    }
  },
  about: {
    summary: "Full-Stack Developer and 1337 Coding School student specializing in low-level systems, DevOps, experienced in building secure, scalable applications. Passionate about building AI solutions and cybersecurity, seeking a Junior Developer or Internship role.",
    funFact: "I am immersed in a rigorous peer-to-peer learning environment focused on autonomous software engineering projects."
  },
  skills: {
    languages: ["C/C++", "Java", "Python", "Go", "Bash", "TypeScript", "JavaScript"],
    frontend: ["React 18", "Svelte", "Tailwind CSS", "Vite", "Shadcn/UI"],
    backend: ["NestJS", "Prisma ORM", "Node.js", "Express", "Microservices", "Socket.io"],
    devops: ["Linux", "Docker", "Containerization", "Git", "AWS EC2", "Oracle A1", "Systems Programming"]
  },
  projects: [
    {
      id: "mediflow",
      title: "MediFlow",
      description: "AI-driven clinical documentation system ensuring seamless code-sharing between frontend and backend architectures.",
      tags: ["NestJS", "React 18", "Prisma ORM", "MySQL", "Socket.io", "TypeScript", "npm workspaces"],
      githubLink: "#",
      liveLink: "https://mediflow.zakaria-didah.dev",
      outcome: "Integrated Speech-to-Text AI model to securely capture doctor-patient interactions.",
      details: {
        problem: "Complex medical documentation workflows taking up too much doctor time.",
        solution: "A responsive, high-performance UI using React 18 and a NestJS backend API with real-time Socket.io messaging.",
        architecture: "Monorepo using npm workspaces, React Query for server-state management."
      }
    },
    {
      id: "exatorrent",
      title: "Exatorrent",
      description: "High-performance torrent streaming platform for real-time media playback before full file download.",
      tags: ["Go", "Svelte", "WebSockets", "Docker"],
      githubLink: "https://github.com/zakaria-didah/exatorrent",
      liveLink: "https://exatorrent.zakaria-didah.dev",
      outcome: "Optimized network throughput and client-side buffering by almost 30%.",
      details: {
        problem: "Waiting for full file download to stream torrent media is slow.",
        solution: "Built custom streaming logic utilizing Go for backend concurrency.",
        architecture: "Deployed on AWS EC2 and Oracle A1 with auto-scaling groups."
      }
    },
    {
      id: "taalime",
      title: "Taalime",
      description: "Educational platform for personalized, adaptive learning experiences using AI-driven tutoring tools.",
      tags: ["Python", "React", "PyTorch", "Tailwind CSS"],
      githubLink: "#",
      liveLink: "https://taalime.tech",
      outcome: "Architected data pipelines to track student progress and dynamically adjust content delivery.",
      details: {
        problem: "Lack of personalized learning paths for students.",
        solution: "AI-driven tutoring tools that adapt based on historical performance metrics.",
        architecture: "Data pipelines built with Python and PyTorch."
      }
    },
    {
      id: "1337-core",
      title: "1337 Core Curriculum",
      description: "Foundational systems including a custom UNIX shell, IRC server, and 3D graphics engines.",
      tags: ["C", "C++98", "Systems Architecture"],
      githubLink: "#",
      liveLink: "#",
      outcome: "Adhered to strict memory management and performance constraints.",
      details: {
        problem: "Learning low-level systems programming and architecture.",
        solution: "Engineered foundational systems from scratch.",
        architecture: "C and C++98, strict memory management."
      }
    }
  ],
  experience: [
    {
      company: "1337 Coding School - UM6P",
      role: "Software Engineering Curriculum (Freshman Student)",
      dates: "2024 - Present",
      description: "Immersed in a rigorous peer-to-peer learning environment focused on systems programming, algorithmic challenges, and autonomous software engineering projects.",
      technologies: ["C", "C++", "Systems Architecture", "Docker"]
    },
    {
      company: "Cadi Ayyad University",
      role: "Economics",
      dates: "2022 - 2024",
      description: "Economics degree before transitioning into Software Engineering.",
      technologies: []
    }
  ],
  certifications: [
    {
      title: "Google Cybersecurity Professional Certificate V2",
      issuer: "Coursera"
    }
  ]
};
