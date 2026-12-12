import type { Metadata } from "next";

import PageIntro from "@/components/sections/PageIntro";

import { schedules, type ScheduleItem } from "@/lib/data/schedules";
import {
  CURRENT_SEASON,
  CURRENT_VENUE,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_OG_IMAGE_ALT,
  SITE_OG_IMAGE_DIMENSIONS,
  SITE_URL,
} from "@/lib/site";

/**
 * Emplacement : app/horaires/page.tsx
 *
 * Page des horaires de cours de Gymnastique Val de Saâne.
 *
 * Les horaires proviennent de lib/data/schedules.ts.
 * Le lieu et la saison proviennent de lib/site.ts.
 */

// ============================================================
// CONFIGURATION SEO
// ============================================================

// URL canonique complète de la page.
const PAGE_URL = `${SITE_URL}/horaires`;

// Titre utilisé pour les métadonnées et les données structurées.
const PAGE_TITLE = `Horaires des cours | ${SITE_NAME}`;

// Description SEO de la page.
const PAGE_DESCRIPTION = `Consultez les horaires des cours de Baby Gym, gymnastique artistique, gymnastique aérobic, marche active, Pilates et cardio-training de ${SITE_NAME} pour la saison ${CURRENT_SEASON.label}.`;

// ============================================================
// DONNÉES STRUCTURÉES JSON-LD
// ============================================================

/**
 * Décrit la page des horaires et son fil d'Ariane.
 *
 * Les entités SportsOrganization et WebSite sont déjà déclarées
 * globalement dans app/layout.tsx.
 *
 * Nous ne les dupliquons donc pas ici.
 */
const schedulesJsonLd = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      inLanguage: "fr-FR",

      // Relation avec le site déclaré dans app/layout.tsx.
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },

      // Relation avec l'association déclarée globalement.
      about: {
        "@id": `${SITE_URL}/#organization`,
      },

      // Référence au fil d'Ariane ci-dessous.
      breadcrumb: {
        "@id": `${PAGE_URL}#breadcrumb`,
      },
    },

    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,

      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Accueil",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Horaires",
          item: PAGE_URL,
        },
      ],
    },
  ],
};

// ============================================================
// MÉTADONNÉES NEXT.JS
// ============================================================

export const metadata: Metadata = {
  title: "Horaires des cours",
  description: PAGE_DESCRIPTION,

  alternates: {
    canonical: "/horaires",
  },

  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE,
        width: SITE_OG_IMAGE_DIMENSIONS.width,
        height: SITE_OG_IMAGE_DIMENSIONS.height,
        alt: SITE_OG_IMAGE_ALT,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE,
        alt: SITE_OG_IMAGE_ALT,
      },
    ],
  },
};

/**
 * Regroupe les cours et les pauses par jour.
 * L'ordre initial des créneaux est conservé.
 */
const schedulesByDay = schedules.reduce<Record<string, ScheduleItem[]>>(
  (groups, schedule) => {
    if (!groups[schedule.day]) {
      groups[schedule.day] = [];
    }

    groups[schedule.day].push(schedule);

    return groups;
  },
  {},
);

/**
 * Compte uniquement les cours, sans les pauses.
 */
function countCourses(items: ScheduleItem[]): number {
  return items.filter((item) => item.type === "course").length;
}

/**
 * Produit un identifiant utilisable dans les attributs HTML.
 */
function createDayId(day: string): string {
  return `day-${day
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

/**
 * Page des horaires.
 */
export default function SchedulesPage() {
  return (
    <>
      {/* Données structurées JSON-LD de la page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schedulesJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <PageIntro
        eyebrow="Informations pratiques"
        title="Horaires des cours"
        description={`Retrouvez les créneaux proposés par l'association et préparez votre participation pour la saison ${CURRENT_SEASON.label}.`}
        schedule="Consultez les horaires et le lieu de pratique avant de participer aux activités."
      />

      <section aria-labelledby="schedule-title" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Introduction du planning */}
          <header className="mb-10">
            <h2
              id="schedule-title"
              className="text-2xl font-bold tracking-tight sm:text-3xl text-primary"
            >
              Nos créneaux de cours
            </h2>

            <p className="mt-3 max-w-2xl text-muted-foreground">
              Retrouvez les activités, les horaires et les tranches d&rsquo;âge.
              Les pauses entre les cours sont indiquées directement dans le
              planning.
            </p>
          </header>

          {/* Lieu de pratique de la saison actuelle */}
          <div className="mb-8 rounded-xl border bg-muted/30 p-5">
            <h3 className="font-semibold text-primary">
              Lieu des activités — saison {CURRENT_SEASON.label}
            </h3>

            <address className="mt-2 not-italic text-sm leading-6 text-muted-foreground">
              {CURRENT_VENUE.name}
              <br />
              {CURRENT_VENUE.streetAddress}
              <br />
              {CURRENT_VENUE.postalCode} {CURRENT_VENUE.city}
            </address>

            <p className="mt-3 text-sm text-muted-foreground">
              Le lieu de pratique pourra évoluer pour la saison suivante. Les
              informations seront actualisées lorsque le changement sera
              confirmé.
            </p>
          </div>

          {/* Affichage si aucun horaire n'est renseigné */}
          {schedules.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <h3 className="font-semibold">Les horaires arrivent bientôt</h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Les créneaux des activités seront publiés dès qu&rsquo;ils
                seront disponibles.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.entries(schedulesByDay).map(([day, daySchedules]) => {
                const courseCount = countCourses(daySchedules);
                const dayId = createDayId(day);

                return (
                  <section
                    key={day}
                    aria-labelledby={dayId}
                    className="overflow-hidden rounded-2xl border bg-card shadow-sm"
                  >
                    {/* En-tête du jour */}
                    <header className="border-b bg-muted/50 px-5 py-4 sm:px-6">
                      <h3 id={dayId} className="text-xl font-bold text-primary">
                        {day}
                      </h3>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {courseCount}{" "}
                        {courseCount > 1
                          ? "cours programmés"
                          : "cours programmé"}
                      </p>
                    </header>

                    {/* Planning horizontal */}
                    <div
                      className="overflow-x-auto"
                      role="region"
                      aria-label={`Créneaux du ${day}`}
                      tabIndex={0}
                    >
                      <div className="flex min-w-max gap-4 p-4 sm:p-6">
                        {daySchedules.map((schedule, index) => {
                          // Affichage d'une pause.
                          if (schedule.type === "break") {
                            return (
                              <article
                                key={`${day}-break-${index}`}
                                className="flex w-52 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed bg-muted/50 p-5 text-center text-primary"
                              >
                                <span aria-hidden="true" className="text-2xl">
                                  ☕
                                </span>

                                <h4 className="mt-3 font-semibold">
                                  {schedule.title}
                                </h4>

                                <p className="mt-2 text-sm font-medium text-primary">
                                  {schedule.time}
                                </p>

                                {schedule.description && (
                                  <p className="mt-2 text-sm text-muted-foreground">
                                    {schedule.description}
                                  </p>
                                )}
                              </article>
                            );
                          }

                          // Affichage d'un cours.
                          return (
                            <article
                              key={`${schedule.activitySlug}-${schedule.time}`}
                              className="flex w-64 shrink-0 flex-col rounded-xl border bg-background p-5 transition-colors hover:border-primary/50 motion-reduce:transition-none"
                            >
                              {/* Horaire */}
                              {/* <p className="text-sm font-semibold text-primary">
                                Horaire
                              </p> */}

                              <p className="mt-1 text-xl font-bold tracking-tight text-primary">
                                {schedule.time}
                              </p>

                              <div
                                className="my-4 border-t"
                                aria-hidden="true"
                              />

                              {/* Activité */}
                              <h4 className="text-lg font-semibold text-primary">
                                {schedule.activity}
                              </h4>

                              <dl className="mt-4 space-y-3 text-sm">
                                <div>
                                  <dt className="font-medium">Âge</dt>

                                  <dd className="mt-1 text-muted-foreground">
                                    {schedule.ageRange}
                                  </dd>
                                </div>
                              </dl>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
