import farmImg from "@/assets/project folder/farm.jpg";
import fitImg from "@/assets/project folder/fit.jpg";
import studyImg from "@/assets/project folder/study.jpg";

export interface ProjectItem {
  slug: string;
  no: string;
  name: string;
  tagline: string;
  tags: string[];
  img: string;
}

export const projects: ProjectItem[] = [
  {
    slug: "farm2city",
    no: "01",
    name: "Farm2City",
    tagline: "Smart Direct Delivery System",
    tags: ["Web App", "Hackathon"],
    img: farmImg,
  },
  {
    slug: "fitloop",
    no: "02",
    name: "FitLoop",
    tagline: "Your Fitness Companion",
    tags: ["Mobile App", "Personal Project"],
    img: fitImg,
  },
  {
    slug: "studysphere",
    no: "03",
    name: "StudySphere",
    tagline: "Plan · Learn · Grow",
    tags: ["Web App", "Academic Tool"],
    img: studyImg,
  },
];

