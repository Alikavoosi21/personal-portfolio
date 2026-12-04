"use client";

import { useEffect, useRef, useState } from "react";
import { questionRows } from "./portfolio-content";

export function QuestionRail() {
  const rail = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const target = rail.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="question-rail" ref={rail} aria-label="سؤال‌هایی که روی آن‌ها کار می‌کنم" data-paused={!inView}>
      <div className="question-rows">
        {questionRows.map((row, index) => (
          <div className="question-row" key={row[0][0]} data-row={index + 1}>
            <div className="question-track" dir="ltr">
              <div className="question-group">
                {row.map(([question, href]) => <a href={href} key={question} dir="rtl">{question}</a>)}
              </div>
              <div className="question-group question-group--copy" aria-hidden="true">
                {row.map(([question, href]) => <a href={href} tabIndex={-1} key={question} dir="rtl">{question}</a>)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
