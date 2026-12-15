import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { courseApi, type Course, type HomeworkSummary } from "../lib/courses";
import { useApp } from "../context/AppContext";
import { selectedProgram } from "../lib/learningNavigation";
import "../courses.css";

export function CourseContinueCard() {
  const { t } = useTranslation();
  const { user } = useApp();
  const programId = selectedProgram(user);
  const [data, setData] = useState<{
    course: Course | null;
    homework: HomeworkSummary | null;
  } | null>(null);
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const result = await courseApi.list();
        if (live) {
          const course =
            result.courses.find((item) => item.id === programId) ??
            result.courses.find((item) => item.activeVersion !== null) ??
            result.courses[0] ??
            null;
          setData({
            course,
            homework:
              result.homework.find(
                (item) =>
                  item.status !== "completed" &&
                  (!course || item.courseId === course.id),
              ) ??
              null,
          });
        }
      } catch {
        /* The main page remains available when courses cannot be loaded. */
      }
    }
    void load();
    return () => {
      live = false;
    };
  }, [programId, user?.applicationId, user?.id]);
  if (!data || (!data.course && !data.homework)) return null;
  const assignment = data.homework;
  return (
    <section
      className="course-homework-links"
      aria-label={t(
        assignment ? "dashboard.lessonHomework" : "dashboard.lessonCourse",
      )}
    >
      <Link
        to={
          assignment
            ? `/homework/${assignment.id}`
            : data.course
              ? `/courses/${data.course.id}`
              : "/courses"
        }
      >
        <span className="course-homework-icon">
          <BookOpen size={20} />
        </span>
        <span>
          <small>
            {t(
              assignment
                ? "dashboard.lessonHomework"
                : "dashboard.lessonCourse",
            )}
          </small>
          <strong dir="auto">
            {assignment?.title ??
              data.course?.nextLesson?.title ??
              t("courses.welcomeTitle")}
          </strong>
        </span>
        <span className="course-homework-action">
          {t(
            assignment
              ? "dashboard.resumeLessonHomework"
              : "dashboard.continueLessonCourse",
          )}
          <ArrowRight size={17} className="directional-arrow" />
        </span>
      </Link>
    </section>
  );
}
