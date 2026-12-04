import Image from "next/image";
import { closingCopy, contacts, scenes } from "./portfolio-content";
import { EducationTimeline, SkillsRibbon } from "./professional-sections";
import { ProjectGallery } from "./project-gallery";
import { QuestionRail } from "./question-rail";
import { ScrollArtwork } from "./scroll-artwork";

const navigation = [
  ["#experience", "دربارهٔ من"],
  ["#projects", "تجربه‌های کاری"],
  ["#skills", "مهارت‌ها"],
  ["#contact", "تماس"],
];

export default function Home() {
  return (
    <main>
      <div className="story" id="story">
        <ScrollArtwork />

        <section className="hero" id="home" data-scene="hero" aria-labelledby="hero-title">
          <header className="site-header wrap">
            <a className="site-name" href="#home">علی کاوسی</a>
            <nav aria-label="بخش‌های پورتفولیو">
              {navigation.map(([href, text]) => <a key={href} href={href}>{text}</a>)}
            </nav>
          </header>

          <div className="hero-layout wrap">
            <div className="hero-copy">
              <h1 id="hero-title">
                <span>از چرایی تا ساخت</span>
                <span>از ساخت تا جذب مشتری</span>
                <span>از جذب مشتری تا ماندگاری</span>
              </h1>
              <p className="hero-role">بازاریابی و رشد، تجربهٔ مشتری و ساخت محصول با هوش مصنوعی</p>
              <div className="hero-actions">
                <a className="primary-link" href="#contact">گفت‌وگو دربارهٔ همکاری</a>
              </div>
              <QuestionRail />
            </div>
            <figure className="portrait-frame" data-shape-frame>
              <div className="portrait-mat">
                <Image src={`${process.env.NEXT_PUBLIC_ASSET_PREFIX}/ali-kavoosi-selected.webp`} alt="پرترهٔ علی کاوسی" fill unoptimized preload />
              </div>
              <figcaption className="portrait-note">
                علی کاوسی <i aria-hidden="true" />
              </figcaption>
            </figure>
          </div>
        </section>

        {scenes.map((scene) => (
          <section key={scene.id} id={scene.id} data-scene={scene.id} className={`stage stage--${scene.id}`} aria-labelledby={`${scene.id}-heading`}>
            <div className="stage-layout wrap">
              <div className="stage-copy">
                <h2 id={`${scene.id}-heading`}>{scene.title}</h2>
                {"english" in scene && <p className="stage-label"><bdi lang="en">{scene.english}</bdi></p>}
                {scene.body.map(paragraph => <p className="stage-body" key={paragraph}>{paragraph}</p>)}
              </div>
              <div className="shape-frame" data-shape-frame>
                {scene.id === "behavior" && (
                  <p className="visually-hidden">انگشت پیش از لمس دکمه مکث می‌کند. با لمس، دکمه روشن می‌شود.</p>
                )}
                {scene.id === "marketing" && (
                  <p className="visually-hidden">محصول متمایز در جای خالی میان گزینه‌های موجود ظاهر می‌شود.</p>
                )}
                {scene.id === "product" && (
                  <p className="visually-hidden">قاب، منطق و رابط محصول به هم می‌رسند و با فعال‌شدن رابط، یک نقطه روشن می‌شود.</p>
                )}
              </div>
            </div>
          </section>
        ))}

        <section id="closing" data-scene="closing" className="stage stage--closing" aria-labelledby="closing-heading">
          <div className="stage-layout wrap">
            <div className="stage-copy">
              <h2 id="closing-heading">این مهارت‌ها کنار هم چه می‌سازند؟</h2>
              {closingCopy.map(text => <p key={text} className="stage-body">{text}</p>)}
              <a className="closing-link" href="#projects">دیدن تجربه‌های کاری <i className="down-arrow" aria-hidden="true"/></a>
            </div>
            <div className="shape-frame" data-shape-frame aria-hidden="true" />
          </div>
        </section>
      </div>

      <ProjectGallery />

      <SkillsRibbon />
      <EducationTimeline />

      <footer id="contact" className="contact-footer" aria-labelledby="contact-heading">
        <div className="footer-layout wrap">
          <div className="contact-doodle" aria-hidden="true"><i /><i /><i /><i /></div>
          <h2 id="contact-heading">مشتری‌هاتان دنبال چه چیزی هستند؟</h2>
          <p className="contact-intro">اگر می‌خواهید مشتری‌هایتان را بهتر بشناسید، برای جذب و ماندگاری آن‌ها استراتژی بازاریابی طراحی کنید یا ایده‌ای را با هوش مصنوعی به محصول برسانید، خوشحال می‌شوم دربارهٔ مسئله‌تان با هم صحبت کنیم.</p>
          <div className="contact-links">
            <a href={contacts.linkedin} className="primary-link">در لینکدین به من پیام بدهید <i className="external-arrow" aria-hidden="true"/></a>
            <a className="text-link" href={`mailto:${contacts.email}`}><bdi>{contacts.email}</bdi></a>
            <a className="text-link" href={contacts.github}>گیت‌هاب</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
