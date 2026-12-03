import { FaGithub, FaNodeJs } from "react-icons/fa";
import {
  SiCss3, SiDocker, SiExpress, SiGit, SiHtml5, SiJavascript, SiMysql, SiPnpm,
  SiPostgresql, SiReact, SiTailwindcss, SiTypescript, SiVercel, SiVite,
} from "react-icons/si";
import { TbApi, TbDatabase } from "react-icons/tb";
import googleCybersecurityBadge from "../assets/certifications/google-cybersecurity.png";
import ibmJavascriptBadge from "../assets/certifications/ibm-javascript.webp";
import awsCloudPractitionerBadge from "../assets/certifications/aws-cloud-practitioner.png";

export const technicalSkills = [
  {
    title: "Frontend",
    skills: [
      { name: "React", icon: SiReact },
      { name: "TypeScript", icon: SiTypescript },
      { name: "JavaScript", icon: SiJavascript },
      { name: "HTML5", icon: SiHtml5 },
      { name: "CSS3", icon: SiCss3 },
      { name: "Tailwind CSS", icon: SiTailwindcss },
    ],
  },
  {
    title: "Backend",
    skills: [
      { name: "Node.js", icon: FaNodeJs },
      { name: "Express.js", icon: SiExpress },
      { name: "REST APIs", icon: TbApi },
      { name: "MikroORM", icon: TbDatabase },
    ],
  },
  {
    title: "Bases de datos",
    skills: [
      { name: "PostgreSQL", icon: SiPostgresql },
      { name: "MySQL", icon: SiMysql },
    ],
  },
  {
    title: "DevOps y herramientas",
    skills: [
      { name: "Docker", icon: SiDocker },
      { name: "Git", icon: SiGit },
      { name: "GitHub", icon: FaGithub },
      { name: "PNPM", icon: SiPnpm },
      { name: "Vite", icon: SiVite },
      { name: "Vercel", icon: SiVercel },
    ],
  },
];

export const softSkills = [
  {
    title: "Comunicación",
    description: "Expreso ideas con claridad y escucho activamente para facilitar el entendimiento dentro del equipo.",
  },
  {
    title: "Resolución de problemas",
    description: "Identifico problemas, evalúo alternativas y aplico soluciones con un enfoque analítico.",
  },
  {
    title: "Atención al detalle",
    description: "Cuido los pequeños aspectos que influyen en la calidad final de un producto.",
  },
  {
    title: "Adaptabilidad",
    description: "Me ajusto a nuevos contextos, herramientas y desafíos con una actitud abierta al aprendizaje.",
  },
  {
    title: "Proactividad",
    description: "Anticipo necesidades, propongo mejoras y asumo responsabilidades de forma autónoma.",
  },
  {
    title: "Colaboración en equipo",
    description: "Trabajo con otras personas, valoro distintas perspectivas y aporto a los objetivos comunes.",
  },
];

export const certifications = [
  {
    title: "Google Cybersecurity Professional Certificate",
    issuer: "Google",
    badge: googleCybersecurityBadge,
    url: "https://www.credly.com/badges/3db279bb-8779-4f0c-a075-63df588f6893/linked_in_profile",
  },
  {
    title: "JavaScript Programming Essentials",
    issuer: "IBM",
    badge: ibmJavascriptBadge,
    url: "https://www.credly.com/badges/431c7f64-bb78-4220-851e-19c95a88cef4/public_url",
  },
  {
    title: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    badge: awsCloudPractitionerBadge,
    status: "En formación...",
  },
];
