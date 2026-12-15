import { ArrowRight, BookOpen, Mic2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { lessonLink, type Course, type HomeworkSummary } from "../lib/courses";

export function NextCourseCard({
  course,
  practice,
  returnTo,
}: {
  course: Course;
  practice?: HomeworkSummary;
  returnTo?: string;
}) {
  const { t } = useTranslation();
  const active = course.versions.find(
    (version) => version.version === course.activeVersion,
  );
  const next = course.nextLesson;
  if (!active || !next) return null;
  const returnQuery = returnTo
    ? new URLSearchParams({ return: returnTo }).toString()
    : "";

  return (
    <section className="course-hero course-next-card">
      <div>
        <p className="course-kicker">{t("courses.nextLesson")}</p>
        <h2 dir="auto">{next.title}</h2>
        <p className="course-next-program" dir="auto">
          {active.plan.title} · {next.unitTitle}
        </p>
        <p dir="auto">{next.objective}</p>
      </div>
      <div className="course-next-actions">
        <Link
          className="button primary"
          to={lessonLink(course) + (returnQuery ? `&${returnQuery}` : "")}
        >
          <Mic2 size={18} aria-hidden="true" />
          {t("courses.startNextLesson")}
          <ArrowRight
            size={17}
            className="directional-arrow"
            aria-hidden="true"
          />
        </Link>
        {practice && (
          <Link
            className="button secondary"
            to={`/homework/${practice.id}${returnQuery ? `?${returnQuery}` : ""}`}
          >
            <BookOpen size={18} aria-hidden="true" />
            {t(
              practice.completedCount
                ? "courses.resumeHomework"
                : "courses.practiceNow",
            )}
          </Link>
        )}
      </div>
    </section>
  );
}
