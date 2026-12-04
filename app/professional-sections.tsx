"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { education, skills, tools } from "./portfolio-content";

const yearFormat = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const timelineYears = [...new Set(education.map(({ date }) => date.slice(0, 4)))];

export function SkillsRibbon() {
  const viewport = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(max-width: 600px)").matches) setShowAll(true);
  }, []);

  useEffect(() => {
    const element = viewport.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills" className="expertise" aria-labelledby="skills-heading">
      <div className="section-heading skills-heading wrap">
        <h2 id="skills-heading">مهارت‌های تخصصی</h2>
        <button
          type="button"
          className="skills-view-button"
          aria-controls="skill-cards"
          onClick={() => setShowAll(value => !value)}
        >
          {showAll ? "حرکت کارت‌ها" : "نمایش همهٔ کارت‌ها"}
          <span className={showAll ? "skills-view-arrow" : "skills-view-grid"} aria-hidden="true" />
        </button>
      </div>
      <div
        ref={viewport}
        className="skills-viewport"
        data-view={showAll ? "grid" : "ribbon"}
        data-running={inView}
      >
        <ul className="skill-cards wrap" id="skill-cards">
          {skills.map((skill) => (
            <li className="skill-card" data-skill={skill.id} key={skill.id}>
              <span className="skill-illustration" aria-hidden="true"><i /><i /><i /><i /></span>
              <h3>{skill.title}</h3>
              <p className="skill-discipline"><bdi lang="en" dir="ltr">{skill.english}</bdi></p>
              <ul className="skill-detail">
                {skill.detail.map(detail => <li key={detail}>{detail}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      <ToolDock />
    </section>
  );
}

function ToolDock() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const activeTool = tools[hovered ?? selected];

  return (
    <div className="tool-dock wrap" id="tools">
      <h3>ابزارهای اصلی</h3>
      <ul className="tool-dock-list" aria-label="ابزارهای اصلی" onPointerLeave={() => setHovered(null)}>
        {tools.map(({ name, icon }, index) => (
          <li key={name}>
            <button
              type="button"
              aria-pressed={selected === index}
              aria-controls="tool-description"
              data-emphasis={hovered === null ? undefined : Math.abs(index - hovered)}
              onPointerEnter={event => {
                if (event.pointerType === "mouse") setHovered(index);
              }}
              onClick={() => setSelected(index)}
            >
              <span className="tool-icon">
                <Image src={`${process.env.NEXT_PUBLIC_ASSET_PREFIX}/tools/${icon}`} alt="" width={30} height={30} unoptimized />
              </span>
              <bdi lang="en">{name}</bdi>
            </button>
          </li>
        ))}
      </ul>
      <p className="tool-description" id="tool-description">
        <bdi lang="en">{activeTool.name}</bdi>
        <span>{activeTool.use}</span>
      </p>
      <p className="visually-hidden" role="status">{tools[selected].use}</p>
    </div>
  );
}

export function EducationTimeline() {
  const [active, setActive] = useState(timelineYears.length - 1);
  const timeline = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = timelineYears.length - 1;
    let next: number;

    switch (event.key) {
      case "ArrowLeft": next = index === last ? 0 : index + 1; break;
      case "ArrowRight": next = index === 0 ? last : index - 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }

    event.preventDefault();
    setActive(next);
    timeline.current?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <section className="learning wrap" id="education" aria-labelledby="education-heading">
      <div className="section-heading">
        <h2 id="education-heading">مسیر یادگیری من</h2>
        <p>مهندسی صنایع در دانشگاه فردوسی مشهد، سپتامبر ۲۰۲۰ تا سپتامبر ۲۰۲۵</p>
      </div>
      <div className="education-timeline">
          <div className="education-tabs" ref={timeline} role="tablist" aria-label="سال‌های تحصیل و دوره‌ها">
            {timelineYears.map((year, index) => (
              <button
                key={year}
                type="button"
                role="tab"
                id={`education-tab-${index}`}
                aria-controls={`education-panel-${index}`}
                aria-selected={active === index}
                tabIndex={active === index ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span>{yearFormat.format(Number(year))}</span>
              </button>
            ))}
          </div>
          {timelineYears.map((year, index) => (
            <div
              key={year}
              className="education-panel"
              role="tabpanel"
              id={`education-panel-${index}`}
              aria-labelledby={`education-tab-${index}`}
              hidden={active !== index}
              tabIndex={0}
            >
              <p className="education-year" aria-hidden="true">{yearFormat.format(Number(year))}</p>
              <ul className="education-events">
                {education.filter(({ date }) => date.startsWith(year)).map(({ date, title, institution }) => (
                  <li key={title} className="education-event--year">
                    <div>
                      <h3>{title}</h3>
                      <p><bdi>{institution}</bdi></p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  );
}
