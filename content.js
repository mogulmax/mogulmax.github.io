/* ------------------------------------------------------------------
   EVERYTHING YOU'D WANT TO EDIT IS IN THIS FILE.
   Save it, refresh the page, done.
------------------------------------------------------------------- */
window.SITE = {
  name: "Max Mogul",
  tagline: "Business development, technical sales and sports technology.",
  location: "Brooklyn, NY",
  email: "maxmogul2021@gmail.com",

  // Paste your links between the quotes. Empty ones stay hidden.
  linkedin: "https://www.linkedin.com/in/max-mogul-7a3144270",
  github: "",

  // A cut-out photo (PNG, transparent background) for the opening scene.
  // Put the file in the assets folder, then write e.g. "assets/max.png".
  photo: "",

  /* Each scene:
     word     the giant word          color / deep   background colors
     ink      text color on the scene object         which 3D object to show
     jobs     what opens on click. "logo" takes an image path; until you add
              one, the "mono" letters show instead. "story" is optional: add
              paragraphs, e.g. story: ["First...", "Then..."]               */
  scenes: [
    {
      id: "home", word: "MOGUL", color: "#1f9d57", deep: "#0a5a33", ink: "#ffffff", object: "home", label: "Home",
    },
    {
      id: "topline", word: "PITCH", color: "#2f63f5", deep: "#1331a8", ink: "#ffffff", object: "headset", label: "Topline Pro",
      title: "Topline Pro", role: "Business Development Representative", dates: "October 2026 – Present",
      tap: "Tap the headset to dial",
      jobs: [{
        org: "Topline Pro", mono: "TP", logo: "assets/logos/topline.png", place: "New York, NY",
        role: "Business Development Representative", dates: "October 2026 – Present",
        points: [
          "Prospect and engage home-service businesses through outbound calling to identify potential customers and create qualified sales opportunities.",
          "Lead product demonstrations and communicate platform capabilities in a clear, customer-focused way to support the sales process.",
          "Manage prospect activity, follow-ups, and pipeline updates using Salesloft and Orum.",
        ],
        tools: ["Salesloft", "Orum"], story: [],
      }],
    },
    {
      id: "salgueiros", word: "PORTO", color: "#e02b36", deep: "#8c0d1c", ink: "#ffffff", object: "ball", label: "SC Salgueiros",
      title: "SC Salgueiros", role: "Semi-Professional Soccer Player", dates: "July 2025 – May 2026",
      tap: "Tap the ball to keep it up",
      jobs: [{
        org: "SC Salgueiros", mono: "SCS", logo: "assets/logos/salgueiros.png", place: "Porto, Portugal",
        role: "Semi-Professional Soccer Player", dates: "July 2025 – May 2026",
        points: [
          "Competed in a professional training and match environment requiring discipline, performance analysis, and collaboration.",
          "Balanced international competition with independent planning and logistics.",
        ],
        story: [],
      }],
    },
    {
      id: "dusc", word: "REELS", color: "#ef4f9b", deep: "#a3195f", ink: "#ffffff", object: "phone", label: "Downtown United",
      title: "Downtown United Soccer Club", role: "Social Media Intern", dates: "May – August 2023",
      tap: "Tap the phone to like",
      jobs: [{
        org: "Downtown United Soccer Club", mono: "DU", logo: "assets/logos/dusc.svg", place: "New York, NY",
        role: "Social Media Intern", dates: "May 2023 – August 2023",
        stats: [["30,000+", "views on short-form videos"], ["4", "videos made every month"]],
        points: [
          "Supported social media content strategy for DUSC, growing Instagram and TikTok followers.",
          "Conceptualized, shot, and edited four videos per month for Reels and TikTok.",
          "Created short-form videos using CapCut that generated more than 30,000 views.",
        ],
        tools: ["CapCut", "Instagram Reels", "TikTok"], story: [],
      }],
    },
    {
      id: "coaching", word: "COACH", color: "#ffc62b", deep: "#f39a10", ink: "#2b1a00", object: "whistle", label: "Coaching",
      title: "Coaching", role: "Carlos Oliveira Soccer Academy and Train with Mogul", dates: "2020 – 2023",
      tap: "Tap the whistle to blow it",
      jobs: [
        {
          org: "Carlos Oliveira Soccer Academy", mono: "CO", logo: "assets/logos/cosa.png", place: "New York, NY",
          role: "Soccer Coach & Counselor", dates: "June 2020 – August 2023",
          stats: [["20+", "youth athletes coached and mentored"]],
          points: [
            "Helped organize soccer clinics, camps, and tournaments, coordinating schedules and logistics.",
            "Coached and mentored 20+ youth athletes, focusing on skill development, teamwork, and sportsmanship.",
          ],
          story: [],
        },
        {
          org: "Train with Mogul", mono: "TM", logo: "", place: "New York, NY",
          role: "Personal Soccer Trainer", dates: "May 2023 – July 2023",
          points: [
            "Conducted personalized training sessions focused on individual skill development, fitness, and tactical awareness.",
            "Worked with players of varying skill levels to improve performance and confidence.",
          ],
          story: [],
        },
      ],
    },
    {
      id: "stlawrence", word: "GRAD", color: "#7b46e8", deep: "#3f1b9c", ink: "#ffffff", object: "cap", label: "St. Lawrence",
      title: "St. Lawrence University", role: "B.A. in Computer Science, minor in Sports Science", dates: "2021 – 2025",
      tap: "Tap the cap to toss it",
      jobs: [{
        org: "St. Lawrence University", mono: "SLU", logo: "assets/logos/stlawrence.png", place: "Canton, NY",
        role: "B.A., Computer Science", dates: "2021 – 2025",
        points: ["Major in Computer Science.", "Minor in Sports Science."],
        story: [],
      }],
    },
    {
      id: "projects", word: "BUILD", color: "#0f8f97", deep: "#07474f", ink: "#ffffff", object: "laptop", label: "Projects",
      title: "Projects", role: "Things I've built, and what I build with", dates: "",
      tap: "Tap the laptop to run the script",
      jobs: [
        {
          org: "Automated News and Weather Alerts", mono: "{ }", logo: "", place: "", role: "Python, APIs, automation", dates: "",
          points: [
            "Integrated NewsAPI, OpenWeatherAPI, and Gemini API to generate automated daily summaries.",
            "Created a macOS shortcut to run the script and display notifications.",
          ],
          story: [],
        },
        {
          org: "Remote File Storage with Old MacBook", mono: "~/", logo: "", place: "", role: "Networking, automation", dates: "",
          points: [
            "Repurposed an old MacBook Air as a personal remote file storage server.",
            "Configured SSH and file transfer protocols for secure remote access.",
          ],
          story: [],
        },
      ],
      skills: {
        Languages: ["Python", "Java", "JavaScript", "OCaml", "Reason", "SQL"],
        Tools: ["Salesloft", "Orum", "Git", "Shell Scripting", "CI/CD", "Flask", "Docker", "APIs", "PostgreSQL", "Firebase", "Google Cloud Platform"],
      },
    },
  ],
};
