import { ArrowUpRight, ChevronDown, FileText, Mail, Star } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { CustomReactMarkdown as Md } from "@/components/react-markdown";
import { getRepositoryStars, researchImpact } from "@/data/research-impact";
import { siteConfig } from "@/data/site";
import { routing } from "@/i18n/routing";
import { generatePersonJsonLd } from "@/lib/jsonld";
import { transformSocialData } from "@/lib/social-icons";
import { jsonldScript } from "@/lib/utils";

import styles from "./page.module.css";

type Link = { label: string; href: string };
type Publication = {
  title: string;
  href: string;
  authors: string;
  venue: string;
  links: Link[];
};
type SelectedWork = Publication & {
  id: string;
  summary: string;
  results?: string;
  image?: string;
  imageAlt?: string;
};
type Home = typeof import("@/i18n/messages/en/collections.json").home;
type Experience =
  (typeof import("@/i18n/messages/en/collections.json").work.items)[number];

function LinkRow({ links }: { links: Link[] }) {
  if (!links.length) return null;
  return (
    <div className={styles.linkRow}>
      {links.map((link) => {
        const stars = getRepositoryStars(link.href);
        return (
          <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
            <span>{link.label}</span>
            {stars !== undefined && (
              <span className={styles.stars} title={`${stars} GitHub stars`}>
                <Star size={12} aria-label="GitHub stars" />
                {stars}
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}

// Evo-Depth, Table 3. Each policy was evaluated 20 times per task.
const trials = [
  { id: "orange", baseline: 75, success: 95 },
  { id: "tennis", baseline: 70, success: 90 },
  { id: "cup", baseline: 55, success: 85 },
] as const;

function RealRobotResults({ labels }: { labels: Home["robotResults"] }) {
  return (
    <div className={styles.robotBoard} role="region" aria-label={labels.caption}>
      <div className={styles.robotBoardHead}>
        <span>{labels.caption}</span>
        <span className={styles.robotLegend}>
          <strong>Evo-Depth</strong> vs π0
        </span>
      </div>
      <div className={styles.robotGrid}>
        {trials.map(({ id, baseline, success }) => (
          <div key={id} className={styles.robotCell}>
            <span className={styles.robotTask}>{labels[id]}</span>
            <div className={styles.robotScore}>
              <strong>{success}%</strong>
              <span className={styles.robotBase}>vs {baseline}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResearchEntry({ pub, home }: { pub: SelectedWork; home: Home }) {
  const [name, subtitle] = pub.title.split(": ");
  return (
    <article id={pub.id} className={styles.pub}>
      <div className={styles.visual}>
        {pub.image && (
          <a
            className={styles.thumb}
            href={pub.image}
            target="_blank"
            rel="noreferrer"
            aria-label={pub.imageAlt || pub.title}
          >
            <Image
              src={pub.image}
              alt={pub.imageAlt || pub.title}
              width={860}
              height={484}
              sizes="(max-width: 780px) 92vw, 340px"
            />
          </a>
        )}
      </div>
      <div className={styles.pubBody}>
        <div className={styles.workTitle}>
          <h3>
            <a
              href={pub.href}
              target="_blank"
              rel="noreferrer"
              aria-label={pub.title}
            >
              {name}
            </a>
          </h3>
          <span className={styles.venue}>{pub.venue}</span>
        </div>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        <Md className={styles.summary}>{pub.summary}</Md>
        {pub.id === "evo-depth" && (
          <RealRobotResults labels={home.robotResults} />
        )}
        <div className={styles.resources}>
          <LinkRow links={pub.links} />
          <details className={styles.details}>
            <summary>
              <span>{pub.results ? home.resultsLabel : home.authorsLabel}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <div className={styles.more}>
              {pub.results && <Md className={styles.moreResults}>{pub.results}</Md>}
              <Md className={styles.authors}>{pub.authors}</Md>
              <p className={styles.note}>{home.pubNote}</p>
            </div>
          </details>
        </div>
      </div>
    </article>
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = (await params).locale || routing.defaultLocale;
  const t = await getTranslations({ locale });
  const social = transformSocialData(t.raw("social"));
  const home = t.raw("home") as Home;
  const { citations } = researchImpact;
  const experience = t.raw("work.items") as Experience[];

  return (
    <main id="main-content" className={styles.main}>
      {jsonldScript(await generatePersonJsonLd(locale))}
      <section id="about" className={styles.intro} aria-labelledby="name">
        <div className={styles.introTop}>
          <div className={styles.introText}>
            <h1 id="name" className={styles.name}>
              {t("name.full")}
              <span className={styles.altName}>{t("subtitle")}</span>
            </h1>
            <p className={styles.interests}>{t("headline")}</p>
            <div className={styles.about}>
              <Md>{home.about}</Md>
              <section id="research-interests" aria-labelledby="interests-heading">
                <h2 id="interests-heading">{home.interestsLabel}</h2>
                <p>{home.researchStatement}</p>
              </section>
              <Md className={styles.authorship}>{home.authorship}</Md>
            </div>
          </div>
          <div className={styles.portraitWrap}>
            <Image
              src={siteConfig.avatarUrl}
              alt={t("name.full")}
              width={200}
              height={200}
              sizes="(max-width: 700px) 104px, 200px"
              className={styles.portrait}
              priority
            />
          </div>
        </div>
        <div className={styles.contact}>
          <a className={styles.mail} href={`mailto:${home.email}`}>
            <Mail size={15} aria-hidden="true" />
            <span>{home.email}</span>
          </a>
          <a className={styles.contactChip} href={home.cvHref} target="_blank" rel="noreferrer">
            <FileText size={14} aria-hidden="true" />
            <span>{home.cvLabel}</span>
          </a>
          <a
            className={styles.contactChip}
            href={social.GoogleScholar.url}
            title={t("home.citationsAsOf", { date: citations.asOf })}
            target="_blank"
            rel="noreferrer"
          >
            <span>{home.scholarLabel}</span>
            <span className={styles.citationCount}>
              {t("home.citationCount", { count: citations.count })}
            </span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            className={styles.contactChip}
            href={social.GitHub.url}
            target="_blank"
            rel="noreferrer"
          >
            <span>GitHub</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            className={styles.contactChip}
            href={social.semanticScholar.url}
            target="_blank"
            rel="noreferrer"
          >
            <span>Semantic Scholar</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
        <p className={styles.seeking}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span>{home.seeking}</span>
        </p>
      </section>

      <section id="research" className={styles.section}>
        <div className={styles.headingRow}>
          <h2>{home.titles.research}</h2>
          <span className={styles.headingMeta}>{home.roleNote}</span>
        </div>
        <div className={styles.pubs}>
          {home.publications.map((pub) => (
            <ResearchEntry key={pub.id} pub={pub} home={home} />
          ))}
        </div>
      </section>

      <section id="news" className={styles.section}>
        <div className={styles.headingRow}>
          <h2>{home.titles.news}</h2>
        </div>
        <ul className={styles.news}>
          {home.news.map((item) => (
            <li key={item.text}>
              <time dateTime={item.date.replace(".", "-")}>{item.date}</time>
              <Md>{item.text}</Md>
            </li>
          ))}
        </ul>
      </section>

      <section id="publications" className={styles.section}>
        <div className={styles.headingRow}>
          <h2>{home.titles.publications}</h2>
          <a
            className={styles.headingLink}
            href={social.GoogleScholar.url}
            target="_blank"
            rel="noreferrer"
          >
            <span>{home.scholarLabel}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <ul className={styles.otherPubs}>
          {home.otherPubs.map((pub) => {
            const isPreprint = pub.venue.toLowerCase().startsWith("arxiv");
            return (
              <li key={pub.title}>
                <div>
                  <span
                    className={`${styles.venue} ${isPreprint ? styles.venueMuted : ""}`}
                  >
                    {pub.venue}
                  </span>
                </div>
                <div>
                  <a
                    className={styles.otherTitle}
                    href={pub.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {pub.title}
                  </a>
                  <Md className={styles.authors}>{pub.authors}</Md>
                  <div className={styles.otherLinks}>
                    <LinkRow links={pub.links} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="experience" className={styles.section}>
        <div className={styles.headingRow}>
          <h2>{home.titles.experience}</h2>
        </div>
        <ol className={styles.experience}>
          {experience.map((item) => (
            <li key={item.company}>
              <div className={styles.datesCol}>
                <p className={styles.dates}>{item.dates}</p>
                {item.current ? (
                  <span className={styles.currentBadge}>
                    <span className={styles.currentDot} aria-hidden="true" />
                    {home.currentLabel}
                  </span>
                ) : null}
              </div>
              <div>
                <h3>{item.company}</h3>
                <Md className={styles.lab}>
                  {[item.title, item.lab].filter(Boolean).join(" · ")}
                </Md>
                {item.people ? (
                  <Md className={styles.people}>{item.people}</Md>
                ) : null}
                {item.text ? (
                  <Md className={styles.expText}>{item.text}</Md>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.section} ${styles.closing}`}>
        <div id="education">
          <div className={styles.headingRow}>
            <h2>{home.titles.education}</h2>
          </div>
          {home.education.map((item) => (
            <div key={item.school} className={styles.closingItem}>
              <h3>{item.school}</h3>
              <p className={styles.closingDetail}>{item.detail}</p>
              <p className={styles.muted}>{item.dates}</p>
            </div>
          ))}
        </div>
        <div id="service">
          <div className={styles.headingRow}>
            <h2>{home.titles.service}</h2>
          </div>
          <ul className={styles.serviceList}>
            {home.service.map((item) => (
              <li key={item.text}>{item.text}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
