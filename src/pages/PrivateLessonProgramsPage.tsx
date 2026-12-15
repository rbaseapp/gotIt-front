import { useCallback, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  MessageCircle,
  Mic2,
  Plus,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageFlag } from "../components/LanguageFlag";
import { NextCourseCard } from "../components/NextCourseCard";
import { RemoteState } from "../components/RemoteState";
import { useApp } from "../context/AppContext";
import { courseApi, privateProgramLink } from "../lib/courses";
import { getLanguageOptions } from "../lib/languages";
import { selectedProgram } from "../lib/learningNavigation";
import {
  lessonTopic,
  listPrivateLessonPage,
  type SavedPrivateLesson,
} from "../lib/privateLesson";
import { courseProgram } from "../lib/programs";
import { useResource } from "../lib/useResource";
import { LessonHomeworkCard } from "./HomeworkPage";
import "../courses.css";
import "./PrivateLessonProgramsPage.css";

export function PrivateLessonProgramsPage() {
  const [params] = useSearchParams();
  const programId = params.get("program");
  return programId ? (
    <ProgramDetails key={programId} programId={programId} />
  ) : (
    <ProgramList language={params.get("language") || undefined} />
  );
}

function ProgramList({ language }: { language?: string }) {
  const { t, i18n } = useTranslation();
  const { user } = useApp();
  const collection = useResource(useCallback(() => courseApi.list(), []));
  const courses = collection.data?.courses ?? [];
  const selected = selectedProgram(user, language);
  const resumable = courses.filter(
    (course) =>
      course.activeVersion !== null &&
      course.nextLesson &&
      (!language || course.preferences.targetLanguageCode === language),
  );
  const next =
    resumable.find((course) => course.id === selected) ?? resumable[0];
  const languages = new Map(getLanguageOptions(i18n.resolvedLanguage || "en"));
  const newProgram = new URLSearchParams({ new: "1" });
  const freePractice = new URLSearchParams({ practice: "free" });
  if (language) {
    newProgram.set("language", language);
    freePractice.set("language", language);
  }

  return (
    <div className="course-page lesson-programs-page">
      <header className="lesson-programs-heading">
        <div>
          <h1>{t("lessonPrograms.title")}</h1>
          <p>{t("lessonPrograms.description")}</p>
        </div>
        <Link className="button primary" to={`/private-lesson?${newProgram}`}>
          <Plus size={19} aria-hidden="true" />
          {t("lessonPrograms.newProgram")}
        </Link>
      </header>
      <RemoteState
        loading={collection.loading}
        error={collection.error}
        retry={collection.reload}
      />
      {next && (
        <NextCourseCard
          course={next}
          practice={collection.data?.homework.find(
            (item) => item.courseId === next.id && item.status !== "completed",
          )}
          returnTo={privateProgramLink(next.id)}
        />
      )}
      {courses.length > 0 ? (
        <ul className="lesson-programs-grid">
          {courses.map((course) => {
            const program = courseProgram(course, t("ux.personalProgram"));
            const status =
              program.status === "draft"
                ? course.draftVersion === null
                  ? "courses.intakeInProgress"
                  : "courses.awaitingApproval"
                : program.status === "completed"
                  ? "courses.courseComplete"
                  : "courses.inProgress";
            const progress = t("courses.completedCount", {
              count: program.completed,
              total: program.total,
            });
            return (
              <li key={program.id}>
                <Link
                  className="lesson-program-card"
                  to={privateProgramLink(program.id)}
                >
                  <span className="lesson-program-card-meta">
                    <span className="lesson-program-language">
                      <LanguageFlag code={program.language} />
                      {languages.get(program.language) ?? program.language}
                    </span>
                    <span>{t(status)}</span>
                  </span>
                  <h2 dir="auto">{program.title}</h2>
                  {program.description && (
                    <p dir="auto">{program.description}</p>
                  )}
                  <span className="lesson-program-card-footer">
                    <span>
                      {program.total > 0 && (
                        <>
                          <progress
                            aria-label={progress}
                            max={program.total}
                            value={program.completed}
                          />
                          <small>{progress}</small>
                        </>
                      )}
                    </span>
                    <ArrowRight
                      className="directional-arrow"
                      size={19}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        collection.data && (
          <section className="lesson-programs-empty">
            <BookOpen size={26} aria-hidden="true" />
            <h2>{t("lessonPrograms.emptyTitle")}</h2>
            <p>{t("lessonPrograms.emptyDescription")}</p>
          </section>
        )
      )}
      <Link
        className="button ghost lesson-programs-free"
        to={`/private-lesson?${freePractice}`}
      >
        <MessageCircle size={18} aria-hidden="true" />
        {t("courses.freePractice")}
      </Link>
    </div>
  );
}

function ProgramDetails({ programId }: { programId: string }) {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const program = useResource(
    useCallback(() => courseApi.get(programId), [programId]),
  );
  const course = program.data?.course;
  const card = course && courseProgram(course, t("ux.personalProgram"));
  const cursor = params.get("before") || undefined;
  const returnTo = privateProgramLink(programId);

  return (
    <div className="course-page lesson-programs-page">
      <Link
        className="course-text-link lesson-programs-back"
        to="/private-lesson"
      >
        <ArrowRight
          className="directional-arrow"
          size={17}
          aria-hidden="true"
        />
        {t("lessonPrograms.backToPrograms")}
      </Link>
      <RemoteState
        loading={program.loading}
        error={program.error}
        retry={program.reload}
      />
      {course && card && (
        <>
          <header className="lesson-programs-heading">
            <div>
              <h1 dir="auto">{card.title}</h1>
              {card.description && <p dir="auto">{card.description}</p>}
            </div>
            <Link
              className={
                course.activeVersion === null
                  ? "button primary"
                  : "button secondary"
              }
              to={`/courses/${programId}?${new URLSearchParams({ return: returnTo })}`}
            >
              <BookOpen size={19} aria-hidden="true" />
              {t(
                course.activeVersion === null
                  ? "programsDesign.finishSetup"
                  : "lessonPrograms.plan",
              )}
            </Link>
          </header>
          <NextCourseCard course={course} returnTo={returnTo} />
          <ProgramHistory
            key={cursor || "latest"}
            courseId={programId}
            cursor={cursor}
            initialLessonId={params.get("record")}
          />
        </>
      )}
    </div>
  );
}

function ProgramHistory({
  courseId,
  cursor,
  initialLessonId,
}: {
  courseId: string;
  cursor?: string;
  initialLessonId: string | null;
}) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(initialLessonId);
  const history = useResource(
    useCallback(
      () => listPrivateLessonPage(12, { courseId, cursor }),
      [courseId, cursor],
    ),
  );
  const lessons = history.data?.lessons ?? [];
  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: "medium",
  });
  const base = privateProgramLink(courseId);
  const page = cursor ? `${base}&before=${encodeURIComponent(cursor)}` : base;

  return (
    <section
      className="lesson-program-history"
      aria-labelledby="lesson-program-history-title"
    >
      <h2 id="lesson-program-history-title">{t("courses.courseHistory")}</h2>
      <RemoteState
        loading={history.loading}
        error={history.error}
        retry={history.reload}
      />
      {history.data && !lessons.length && <p>{t("courses.noCourseHistory")}</p>}
      {lessons.length > 0 && (
        <ol className="lesson-program-history-list">
          {lessons.map((lesson) => {
            const isOpen = expanded === lesson.id;
            const panel = `lesson-program-report-${lesson.id}`;
            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  className="lesson-program-history-toggle"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setExpanded(isOpen ? null : lesson.id)}
                >
                  <span className="lesson-program-history-icon">
                    <Mic2 size={20} aria-hidden="true" />
                  </span>
                  <span className="lesson-program-history-title">
                    <strong dir="auto">{lessonTopic(lesson, t)}</strong>
                    <small>
                      <time dateTime={lesson.startedAt}>
                        {date.format(new Date(lesson.startedAt))}
                      </time>
                      {" · "}
                      {t(`privateLesson.history.status.${lesson.status}`)}
                    </small>
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <div
                  id={panel}
                  className="lesson-program-history-detail"
                  hidden={!isOpen}
                >
                  {isOpen && (
                    <ProgramLessonFeedback
                      lesson={lesson}
                      returnTo={`${page}&record=${lesson.id}`}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {(cursor || history.data?.nextCursor) && (
        <div className="lesson-program-history-pages">
          {cursor && (
            <Link className="button secondary" to={base}>
              {t("lessonPrograms.latestLessons")}
            </Link>
          )}
          {history.data?.nextCursor && (
            <Link
              className="button secondary"
              to={`${base}&before=${history.data.nextCursor}`}
            >
              {t("lessonPrograms.earlierLessons")}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

function ProgramLessonFeedback({
  lesson,
  returnTo,
}: {
  lesson: SavedPrivateLesson;
  returnTo: string;
}) {
  const { t } = useTranslation();
  const report = lesson.report;
  if (!report)
    return (
      <p>
        {t(
          lesson.status === "report_failed"
            ? "privateLesson.report.failed"
            : `privateLesson.history.status.${lesson.status}`,
        )}
      </p>
    );

  const language = lesson.supportLanguageCode ?? lesson.targetLanguageCode;
  return (
    <>
      <section>
        <h3>{t("privateLesson.report.title")}</h3>
        <p dir="auto" lang={language}>
          {report.summary}
        </p>
      </section>
      {report.strengths.length > 0 && (
        <section>
          <h3>{t("privateLesson.report.strengths")}</h3>
          <ul>
            {report.strengths.map((strength, index) => (
              <li key={index} dir="auto">
                {strength}
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.corrections.length > 0 && (
        <section>
          <h3>{t("privateLesson.report.corrections")}</h3>
          <ul>
            {report.corrections.map((correction, index) => (
              <li key={index}>
                <p dir="auto" lang={lesson.targetLanguageCode}>
                  <del>{correction.original}</del>
                  {" → "}
                  <strong>{correction.corrected}</strong>
                </p>
                <p dir="auto">{correction.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.grammarPoints.length > 0 && (
        <section>
          <h3>{t("privateLesson.report.grammar")}</h3>
          <ul>
            {report.grammarPoints.map((point, index) => (
              <li key={index} dir="auto">
                <strong>{point.topic}</strong>
                {" · "}
                {point.explanation}
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.vocabulary.some((item) => item.note) && (
        <section>
          <h3>{t("privateLesson.report.vocabulary")}</h3>
          <ul>
            {report.vocabulary
              .filter((item) => item.note)
              .map((item) => (
                <li key={item.learningItemId}>
                  <strong dir="auto" lang={lesson.targetLanguageCode}>
                    {item.sourceText}
                  </strong>
                  {" · "}
                  <span dir="auto" lang={language}>
                    {item.note}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}
      {report.nextLessonPlan && (
        <section>
          <h3>{t("privateLesson.report.next")}</h3>
          <p dir="auto" lang={language}>
            {report.nextLessonPlan}
          </p>
        </section>
      )}
      <LessonHomeworkCard lessonId={lesson.id} returnTo={returnTo} />
    </>
  );
}
