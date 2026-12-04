"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { projects } from "./portfolio-content";

export function ProjectGallery() {
  const [active, setActive] = useState(0);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const number = new Intl.NumberFormat("fa-IR");
  const total = projects.length;

  function advance(direction: number) {
    setActive(index => (index + total + direction) % total);
  }

  return (
    <section
      className="projects"
      id="projects"
      aria-labelledby="projects-heading"
    >
      <div className="wrap">
        <div className="section-heading">
          <h2 id="projects-heading">تجربه‌های کاری</h2>
        </div>

        <div className="gallery-layout">
          <div className="gallery-info">
            <div className="project-panels" aria-live="polite">
              {projects.map((project, index) => (
                <article className="project-panel" data-active={index === active} aria-hidden={index !== active} inert={index !== active} key={project.id}>
                  <h3><bdi>{project.name}</bdi></h3>
                  <p className="project-area">{project.area}</p>
                  <p className="project-period">{project.period}</p>
                  <p className="project-description">{project.description}</p>
                  <div className="project-outcome">
                    <span>خروجی کار</span>
                    <strong>{project.outcome}</strong>
                  </div>
                  <details className="project-details">
                    <summary>جزئیات تجربه</summary>
                    <ul>
                      {project.details.map(detail => <li key={detail}>{detail}</li>)}
                    </ul>
                  </details>
                  {"link" in project && <a className="text-link" href={project.link.url}>{project.link.label}</a>}
                </article>
              ))}
            </div>

            <div className="gallery-controls" onKeyDown={event => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              advance(event.key === "ArrowLeft" ? 1 : -1);
            }}>
              <button type="button" className="arrow-button" onClick={() => advance(-1)} aria-label="تجربهٔ کاری قبلی">
                <i className="gallery-arrow gallery-arrow--right" aria-hidden="true"/>
              </button>
              <button type="button" className="arrow-button" onClick={() => advance(1)} aria-label="تجربهٔ کاری بعدی">
                <i className="gallery-arrow" aria-hidden="true"/>
              </button>
              <output aria-label="شمارهٔ تجربهٔ کاری">{number.format(active + 1)} <span>از</span> {number.format(total)}</output>
            </div>
          </div>

          <div
            className="project-deck"
            aria-hidden="true"
            onPointerDown={event => {
              if (event.pointerType !== "mouse") pointer.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerCancel={() => { pointer.current = null; }}
            onPointerUp={event => {
              const origin = pointer.current;
              pointer.current = null;
              if (!origin) return;
              const horizontal = event.clientX - origin.x;
              const vertical = event.clientY - origin.y;
              if (Math.abs(horizontal) > 45 && Math.abs(horizontal) > Math.abs(vertical)) {
                advance(horizontal < 0 ? 1 : -1);
              }
            }}
          >
            {projects.map((project, index) => {
              const rank = (index - active + total) % total;
              const position = rank === total - 1 ? "previous" : rank < 3 ? rank : "away";
              return (
                <div className="deck-cover" key={project.id} data-position={position} data-art={project.art}>
                  <div className="cover-composition">
                    {"preview" in project ? (
                      <Image className="cover-preview" src={`${process.env.NEXT_PUBLIC_ASSET_PREFIX}${project.preview}`} alt="" width={1280} height={720} sizes="(max-width: 600px) 72vw, 400px" />
                    ) : (
                      <div className="cover-motif" aria-hidden="true">
                        <i/><i/><i/><i/><i/>
                      </div>
                    )}
                  </div>
                  <div className="cover-identity">
                    {"logo" in project && <Image className="cover-logo" src={`${process.env.NEXT_PUBLIC_ASSET_PREFIX}${project.logo}`} alt="" width={56} height={56} unoptimized />}
                    <strong><bdi>{project.mark}</bdi></strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
