import {
  cara,
  flikart,
  flytravel,
  portfolio,
  colorfol,
  // scoreify, // project commented out below
  vasesDhonneur,
  threeR,
  syneduc,
  studentResultSystem,
  evShine,
  ednShine,
  cravies,
  gpt3,
  expertLink,
  pythonCameroon,
  photoJourneyLanding,
  sosLD,
  tebunahTraining,
  tebunahTech,
  shinnatini
} from "../assets/projects";
import { FaPython, FaPersonChalkboard,  FaNode, FaPhp, FaReact } from "react-icons/fa6";
import { SiJavascript, SiNextdotjs, SiReact, SiGit, SiGithub, SiSwagger, SiThreedotjs, SiTailwindcss, SiReacthookform, SiExpress, SiFastapi, SiDjango, SiLaravel, SiMongodb, SiMysql, SiMongoose, SiRedux, SiI18Next, SiGitlab, SiVercel, SiCpanel, SiGithubactions, SiOvh, SiFilezilla, SiSass, SiElectron, SiClaude } from "react-icons/si";
import { MdEngineering } from "react-icons/md";

const toolsLibrary = {
  react: {
    icon: <SiReact size={30}/>, 
    label: "React"
  },
  next: {
    icon: <SiNextdotjs size={30}/>, 
    label: "Next.js"
  },
  tailwind: {
    icon: <SiTailwindcss size={30}/>,
    label: "Tailwind CSS"
  },
  framer: {
    icon: null,
    label: "Framer Motion"
  },
  gsap: {
    icon: null,
    label: "GSAP"
  },
  aceternity: {
    icon: null,
    label: "Aceternity UI"
  },
  preline: {
    icon: null,
    label: "Preline UI"
  },
  javascript: {
    icon: <SiJavascript size={30}/>,
    label: "JavaScript"
  },
  python: {
    icon: <FaPython size={30}/>,
    label: "Python"
  },
  nodejs: {
    icon: <FaNode size={30}/>,
    label: "Node.js"
  },
  express: {
    icon: <SiExpress size={30}/>,
    label: "Express.js"
  },
  fastapi: {
    icon: <SiFastapi size={30}/>,
    label: "FastAPI"
  },
  django: {
    icon: <SiDjango size={30}/>,
    label: "Django"
  },
  php: {
    icon: <FaPhp size={30}/>,
    label: "PHP"
  },
  laravel: {
    icon: <SiLaravel size={30}/>,
    label: "Laravel"
  },
  mongodb: {
    icon: <SiMongodb size={30}/>,
    label: "MongoDB"
  },
  mysql: {
    icon: <SiMysql size={30}/>,
    label: "MySQL"
  },
  mongoose: {
    icon: <SiMongoose size={30}/>,
    label: "Mongoose"
  },
  threejs: {
    icon: <SiThreedotjs size={30}/>,
    label: "Three.js"
  },
  electron: {
    icon: <SiElectron size={30}/>,
    label: "Electron.js"
  },
  reactNative: {
    icon: <FaReact size={30}/>,
    label: "React Native"
  },
  redux: {
    icon: <SiRedux size={30}/>,
    label: "Redux"
  },
  reactHookForm: {
    icon: <SiReacthookform size={30}/>,
    label: "React Hook Form"
  },
  i18next: {
    icon: <SiI18Next size={30}/>,
    label: "i18next"
  },
  emailjs: {
    icon: null,
    label: "EmailJS"
  },
  nodemailer: {
    icon: <FaNode size={30}/>,
    label: "Nodemailer"
  },
  swagger: {
    icon: <SiSwagger size={30}/>,
    label: "Swagger UI"
  },
  git: {
    icon: <SiGit size={30}/>,
    label: "Git"
  },
  github: {
    icon: <SiGithub size={30}/>,
    label: "GitHub"
  },
  gitlab: {
    icon: <SiGitlab size={30}/>,
    label: "GitLab"
  },
  vercel: {
    icon: <SiVercel size={30}/>,
    label: "Vercel"
  },
  cpanel: {
    icon: <SiCpanel size={30}/>,
    label: "cPanel"
  },
  githubActions: {
    icon: <SiGithubactions size={30}/>,
    label: "GitHub Actions"
  },
  ovhCloud: {
    icon: <SiOvh size={30}/>,
    label: "OVH Cloud"
  },
  filezilla: {
    icon: <SiFilezilla size={30}/>,
    label: "FileZilla"
  },
  sass: {
    icon: <SiSass size={30}/>,
    label: "SASS"
  },
  playwright:{
    icon: null,
    label: "Playwright"
  },
  backstopJS:{
    icon: null,
    label: "BackstopJS"
  },
  claude:{
    icon: <SiClaude size={30}/>,
    label: "Claude AI"
  }
};

export const navlinks = (t) => [
  {
    label: t("about"),
    path: "/about",
  },
  {
    label: t("contact"),
    path: "/contact",
  },
  {
    label: t("experience"),
    path: "/experience",
  },
  {
    label: t("projects"),
    path: "/projects",
  },
  {
    label: t("resume"),
    path: "/resume",
  },
];

const services = [
  {
    title: "IT instructor",
  },
  {
    title: "Software Developer",
  },
  {
    title: "Software Engineer",
  },
];

const experiences_tech = (t) => [
  // {
  //   id: 1,
  //   title: t("gDes"),
  //   company: "Personal, Benevolent",
  //   icon: <DesignServicesOutlined size={30} />,
  //   date: `${t("since")} - Mar 2025`,
  // },
  {
    id: 2,
    title: t("itIns"),
    company: "CIA Formation",
    icon: <FaPersonChalkboard size={30} />,
    date: `${t("since")} - Aug 2024`,
  },
  {
    id: 3,
    title: t("se"),
    company: `${t("p")}, Powerk-soft, Pro service, Leratel`,
    icon: <MdEngineering size={30} />,
    date: `${t("since")} - Sept 2022`,
  },
  {
    id: 4,
    title: t("js"),
    company: `PS Holdings, CIA Formation, Powerk-soft, Pro service, Flikart +, ${t("i")}`,
    icon: <SiJavascript size={30} />,
    date: `${t("since")} - Sept 2022`,
  },
  {
    id: 5,
    title: t("py"),
    company: `${t("p")}, ${t("i")}, Powerk-soft, Pro service`,
    icon: <FaPython size={30} />,
    date: `${t("since")} - Sept 2020`,
  },
];

const experiences = (t) => [
  // {
  //   id: 1,
  //   title: t("gDes"),
  //   company_name: "Personal, Benevolent",
  //   date: `${t("since")} - Mar 2025`,
  //   points: [
  //     t("exp.graphic_designer.point1"),
  //     t("exp.graphic_designer.point2"),
  //   ],
  // },
  {
    id: 2,
    title: t("itIns"),
    company_name: "CIA Formation",
    date: `${t("since")} - Aug 2024`,
    points: [
      t("exp.it_instructor.point1"),
      t("exp.it_instructor.point2"),
      t("exp.it_instructor.point3"),
      t("exp.it_instructor.point4"),
      t("exp.it_instructor.point5"),
      t("exp.it_instructor.point6"),
    ],
  },
  {
    id: 3,
    title: t("js"),
    company_name: `CIA Formation, Powerk-soft, Pro service, Flikart +, ${t(
      "i"
    )}`,
    date: `${t("since")} - Oct 2022`,
    points: [
      t("exp.js_developer.point1"),
      t("exp.js_developer.point2"),
      t("exp.js_developer.point3"),
      t("exp.js_developer.point4"),
      t("exp.js_developer.point5"),
      t("exp.js_developer.point6"),
      t("exp.js_developer.point7"),
      t("exp.js_developer.point8"),
    ],
  },
  {
    id: 4,
    title: t("py"),
    company_name: `${t("p")}, ${t("i")}, Powerk-soft, Pro service`,
    date: `${t("since")} - Sept 2021`,
    points: [
      t("exp.python_developer.point1"),
      t("exp.python_developer.point2"),
      t("exp.python_developer.point3"),
    ],
  },
  {
    id: 5,
    title: t("se"),
    company_name: `${t("p")}, Powerk-soft, Pro service, Leratel`,
    date: `${t("since")} - Sept 2021`,
    points: [
      t("exp.software_engineer.point1"),
      t("exp.software_engineer.point2"),
      t("exp.software_engineer.point3"),
      t("exp.software_engineer.point4"),
    ],
  },
];

const projects = [
  {
    id: 1,
    name: "My portfolio",
    description:
      "This is my portfolio website (this site). I used ReactJS, TailwindCSS, Framer motion, ThreeJS, and other npm libraries for the UI. I utilized emailJS to bear mail messages. I deployed the site on CPanel with Github actions bearing the CI/CD pipeline.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.tailwind,
      toolsLibrary.framer,
      toolsLibrary.i18next,
      toolsLibrary.emailjs,
      toolsLibrary.cpanel,
      toolsLibrary.git,
      toolsLibrary.github,
      toolsLibrary.githubActions,
    ],
    role: "FrontEnd Developer",
    code: "https://github.com/EssiJunior/my-portfolio.git",
    demo: "https://essijunior.com",
    image: portfolio,
    inProgress: true,
  },
  {
    id: 2,
    name: "SOS Lost Documents",
    description:
      "This is SOS Lost Documents, a platform for managing lost documents. I used NextJS, TailwindCSS, Framer motion, ThreeJS, and other npm libraries for the UI. I utilized FastAPI, Python, and other libraries to develop and document Rest APIs. I deployed the site on Vercel which has a standalone CI/CD pipeline.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.framer,
      toolsLibrary.vercel,
      toolsLibrary.fastapi,
      toolsLibrary.git,
      toolsLibrary.github,
      toolsLibrary.claude
    ],
    role: "Fullstack Developer",
    code: "",
    demo: "https://sos-ld.essijunior.com/",
    image: sosLD,
    inProgress: true,
  },
  {
    id: 3,
    name: "Tebunah Training",
    description:
      "This is Tebunah Training, a platform for professional training. I used NextJS, TailwindCSS, Framer motion, ThreeJS, and other npm libraries for the UI. I utilized FastAPI, Python, and other libraries to develop and document Rest APIs. I deployed the site on Vercel which has a standalone CI/CD pipeline.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.framer,
      toolsLibrary.vercel,
      toolsLibrary.fastapi,
      toolsLibrary.git,
      toolsLibrary.github,
    ],
    role: "Fullstack Developer",
    code: "",
    demo: "https://training.tebunah.tech/",
    image: tebunahTraining,
    inProgress: true,
  },
  {
    id: 4,
    name: "Tebunah Tech",
    description:
      "This is Tebunah Tech, a platform for technical services. I used NextJS, TailwindCSS, Framer motion, ThreeJS, and other npm libraries for the UI. I utilized FastAPI, Python, and other libraries to develop and document Rest APIs. I deployed the site on Vercel which has a standalone CI/CD pipeline.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.framer,
      toolsLibrary.vercel,
      toolsLibrary.fastapi,
      toolsLibrary.git,
      toolsLibrary.github,
    ],
    role: "Fullstack Developer",
    code: "",
    demo: "https://tebunah.tech/",
    image: tebunahTech,
    inProgress: true,
  },
  {
    id: 5,
    name: "Expert Link",
    description:
      "This is ExpertLink, a professional platform whose main objective is to connect the experts of the Cameroon Life Word Mission. I used NextJS, TailwindCSS, Framer motion, ThreeJS, and other npm libraries for the UI. I utilized FastAPI, Python, and other libraries to develop and document Rest APIs. I deployed the site on Vercel which has a standalone CI/CD pipeline.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.framer,
      toolsLibrary.vercel,
      toolsLibrary.fastapi,
      toolsLibrary.git,
      toolsLibrary.github,
    ],
    role: "Fullstack Developer",
    code: "",
    demo: "https://expert-link.essijunior.com/",
    image: expertLink,
    inProgress: true,
  },
  // {
  //   id: 6,
  //   name: "Scoreify",
  //   description:
  //     "I build the web app that manages exams results. I use ReactJS, TailwindCSS, Framer Motion, React Hook Form, and other npm libraries for the UI. I use FastAPI, Python, and other libraries to develop and document Rest APIs. The database is a NoSQL type, MongoDB. I use pymongo to bear it. I deployed the site on CPanel with Github actions bearing the CI/CD pipeline.",
  //   tools: [
  //     toolsLibrary.react,
  //     toolsLibrary.tailwind,
  //     toolsLibrary.framer,
  //     toolsLibrary.reactHookForm,
  //     toolsLibrary.fastapi,
  //     toolsLibrary.python,
  //     toolsLibrary.swagger,
  //     toolsLibrary.mongodb,
  //     toolsLibrary.cpanel,
  //     toolsLibrary.git,
  //     toolsLibrary.github,
  //     toolsLibrary.githubActions,
  //   ],
  //   role: "Fullstack Developer",
  //   code: "",
  //   demo: "https://scoreify.essijunior.com/",
  //   image: scoreify,
  //   mockup: true, // laptop mockup: no live site to capture
  // },
  {
    id: 6,
    name: "Reduce-Reuse-Recycle",
    description:
      "I and my team built the web site for the 2024 Mountain Hub Hackathon. We used FrontEnd, TailwindCSS, Aceternity UI, and other npm libraries for the UI. Django, Django-rest, Swagger UI, and related libraries to develop and document Rest APIs. The database was an NoSQL type, MongoDB. I intervened in the development of the frontend. ",
    tools: [
      toolsLibrary.next,
      toolsLibrary.react,
      toolsLibrary.tailwind,
      toolsLibrary.aceternity,
      toolsLibrary.vercel,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://3r-platform.vercel.app/",
    image: threeR,
  },
];

const realisations = [
  {
    id: "shinnatini",
    name: "Shinnatini",
    description:
      "I built the web site of Shinnatini, a Cameroonian gospel artist. It presents her music, videos, concerts and bookings, in French and English, with a light and dark theme. I used NextJS, TailwindCSS, and other npm libraries for the UI. I deployed the site on OVH Cloud.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.ovhCloud,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://shinnatini.com/",
    image: shinnatini,
  },
  {
    id: "edn-shine",
    name: "Editions Shine Ministries",
    description:
      "I built the web site of a house of editions. I used FrontEnd, TailwindCSS, Aceternity UI, and other npm libraries for the UI. FastAPI for the site's server (as it's a dynamic website). I deployed the site on OVH Cloud, using FileZilla.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.aceternity,
      toolsLibrary.fastapi,
      toolsLibrary.ovhCloud,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "Fullstack Developer",
    code: "",
    demo: "https://editionshineministries.com/",
    image: ednShine,
    inProgress: true,
  },
  {
    id: "ev-shine",
    name: "Evangéliste Shine Ministries",
    description:
      "I built the web site of a Christian evangelist. I used FrontEnd, TailwindCSS, Aceternity UI, and other npm libraries for the UI. I used FrontEnd, TailwindCSS, Aceternity UI, and other npm libraries for the UI. FastAPI for the site's server (as it's a dynamic website). I deployed the site on OVH Cloud, using FileZilla.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.aceternity,
      toolsLibrary.fastapi,
      toolsLibrary.ovhCloud,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "Fullstack Developer",
    code: "",
    demo: "https://evangelisteshineministries.com/",
    image: evShine,
    inProgress: true,
  },
  {
    id: "vases-d-honneurs",
    name: "Assemblee des Vases d'honneur",
    description:
      "I built the web site of a Christian association. I used FrontEnd, TailwindCSS, Aceternity UI, and other npm libraries for the UI. I deployed the site on CPanel with Github actions bearing the CI/CD pipeline.",
    tools: [
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.aceternity,
      toolsLibrary.cpanel,
      toolsLibrary.git,
      toolsLibrary.github,
      toolsLibrary.githubActions,
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://ass-vasesdhonneur.com/",
    image: vasesDhonneur,
    mockup: true, // laptop mockup: no live site to capture
  },
  {
    id: "cara",
    name: "CARA",
    description:
      "I built the first version of the web site of a company that promotes services for African and Russian partneships. I used ReactJS, Tailwind CSS, Preline UI and other npm libraries for the UI. I utilized nodemailer to bear mail messages.",
    tools: [toolsLibrary.react, toolsLibrary.tailwind, toolsLibrary.preline, toolsLibrary.cpanel, toolsLibrary.git, toolsLibrary.github],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://russiaafrica.org",
    image: cara,
    preferImage: true, // keep our image: the live site is no longer the version I built
  },
  {
    id: "fly-travel",
    name: "Fly Travel Agency",
    description:
      "I built the first version static website of a traveling agency company. I used ReactJS, TailwindCSS, Material UI, emailJS, saas, i18next and other npm libraries for the UI.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.tailwind,
      toolsLibrary.sass,
      toolsLibrary.cpanel,
      toolsLibrary.git,
      toolsLibrary.github,
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://flytravel.agency",
    image: flytravel,
    preferImage: true, // keep our image: the live site is no longer the version I built
  },
  {
    id: "colorfol-artists",
    name: "Colorfol artists",
    description:
      "I maintained and built some new interfaces of Colorfol artists web app. I used ReactJS, TailwindCSS, Material UI and other npm libraries for the UI.",
    tools: [
      toolsLibrary.react, 
      toolsLibrary.tailwind, 
      toolsLibrary.git, 
      toolsLibrary.gitlab
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://www.artists.colorfol.com/",
    image: colorfol,
    preferImage: true, // keep our image: the live site is no longer the version I built
  },
  {
    id: "srms",
    name: "Student Result System",
    description:
      "I and my team worked on the development of a desktop app that manages exams results for a school in the South region of Cameroon. We used ElectronJS for the UI, NodeJS, ExpressJS, and other npm libraries for the backend, MySQL for the database, Git for version control, and Github for the hosting of the code.",
    tools: [
      toolsLibrary.electron, 
      toolsLibrary.nodejs, 
      toolsLibrary.express, 
      toolsLibrary.mysql, 
      toolsLibrary.git, 
      toolsLibrary.github
    ],
    role: "Desktop Frontend Developer",
    code: "",
    demo: "",
    image: studentResultSystem,
    mockup: true, // laptop mockup: no live site to capture
  },
  {
    id: "syneduc",
    name: "Syneduc",
    description:
      "I worked in the development of an e-learning platform for a company. We used Laravel. I improved my PHP level and my knowledge of the Laravel framework.",
    tools: [
      toolsLibrary.laravel,
      toolsLibrary.php,
      toolsLibrary.mysql,
      toolsLibrary.git,
      toolsLibrary.gitlab
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://syneduc.com/",
    image: syneduc,
  },
  {
    id: "flikart",
    name: "Flikart +",
    description:
      "I built the web site of a company that promotes african culture. I used ReactJS, TailwindCSS, Material UI, ThreeJS and other npm libraries for the UI. I utilized NodeJS, ExpressJS, Nodemailer, Swagger UI, Mongoose and related libraries to develop and document Rest APIs. The database was a NoSQL type, MongoDB. We used Mongoose to bear it. I deployed the site on CPanel with Github actions bearing the CI/CD pipeline.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.tailwind,
      toolsLibrary.threejs,
      toolsLibrary.nodejs,
      toolsLibrary.express,
      toolsLibrary.swagger,
      toolsLibrary.mongodb,
      toolsLibrary.cpanel,
      toolsLibrary.git,
      toolsLibrary.github,
      toolsLibrary.githubActions,
    ],
    role: "FullStack Developer",
    code: "",
    demo: "https://flikart.org",
    image: flikart,
    mockup: true, // laptop mockup: no live site to capture
  },
  {
    id: "chp-compta",
    name: "CHP compta",
    description:
      "I built a medical items task management cross platform mobile application. I used React native, and other npm libraries for the UI. I utilized FastAPI and related libraries to develop the server. The database was a NoSQL type, MongoDB.",
    tools: [toolsLibrary.reactNative, toolsLibrary.fastapi, toolsLibrary.redux, toolsLibrary.mongodb, toolsLibrary.git, toolsLibrary.github],
    role: "FullStack Mobile Developer",
    code: "",
    demo: "",
    image: "",
  },
];


const tests = [
  {
    id: "pythonCameroon",
    name: "Python Cameroon",
    description:
      "In 2025, I had the chance to join Python Cameroon. I was UI/UX and Graphic Designer there till august 2026. I visitted the site, it was very nice, with cool animations. I contributted to provide a better UI/UX.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.tailwind,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://pythoncameroon.org/",
    image: pythonCameroon,
  },
  {
    id: "photoJourneyLanding",
    name: "Photo Journey Landing Page",
    description:
      "I developed a landing page as practical test for a job. Here was the first time to implement regression and End to End (E2E) testing.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.next,
      toolsLibrary.tailwind,
      toolsLibrary.playwright,
      toolsLibrary.backstopJS,
      toolsLibrary.git,
      toolsLibrary.github,
      toolsLibrary.vercel
    ],
    role: "FrontEnd Developer",
    code: "https://github.com/EssiJunior/photo-journey-landing",
    demo: "https://photo-journey-landing.vercel.app/",
    image: photoJourneyLanding,
  },
  {
    id: "cravies",
    name: "Cravies",
    description:
      "I was given this 2 pages app as a recruitment test, to done in 2 days. I achieved the work in 20 hrs. This is an experience I loved.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.tailwind,
      toolsLibrary.vercel,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "FrontEnd Developer",
    code: "https://github.com/EssiJunior/cravies",
    demo: "https://nepj-cravies.vercel.app/",
    image: cravies,
  },
  {
    id: "gpt-3",
    name: "GPT-3",
    description:
      "I worked step by step on a @jamastery tutorial on YouTube, understanding how each pat of the code is done. Above that, I incorporated the Code bespratices mentality that @jsmastery teaches. Implementing this tutorial was a crucial step in my career, it's why it is here.",
    tools: [
      toolsLibrary.react,
      toolsLibrary.vercel,
      toolsLibrary.git,
      toolsLibrary.github
    ],
    role: "FrontEnd Developer",
    code: "",
    demo: "https://essijunior-gpt-3.vercel.app/",
    image: gpt3,
  },
];

// Canonical host: the live site redirects essijunior.com -> www.essijunior.com,
// so every canonical/og:url must use www.
const baseURL = "https://www.essijunior.com";

// Default social-share image (1200x630, public/og-image.jpg).
const ogImage = `${baseURL}/og-image.jpg`;

const yearsOfExp = Number(
(
  (Date.now() - new Date("2021-08-01T00:00:00Z").getTime()) /
  (1000 * 60 * 60 * 24 * 365.25)
).toFixed(1)
);

export { services, experiences_tech, experiences, projects, realisations, tests, ogImage, baseURL, yearsOfExp, toolsLibrary };
