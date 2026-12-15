import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  coursePaths,
  courseStartingLevels,
  type CourseDirection,
} from "../lib/courses";

export function CourseDirectionFields({
  direction,
  onChange,
  disabled,
}: {
  direction: CourseDirection;
  onChange: (direction: CourseDirection) => void;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const pathName = useId();
  const conversation = direction.path === "conversation";
  return (
    <>
      <fieldset className="course-direction" disabled={disabled}>
        <legend>{t("courses.path")}</legend>
        <div className="course-direction-options">
          {coursePaths.map((path) => (
            <label key={path}>
              <input
                type="radio"
                name={pathName}
                value={path}
                checked={direction.path === path}
                onChange={() => onChange({ ...direction, path })}
              />
              <span>{t(`courses.paths.${path}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="course-goal-field">
        <span>
          {t(conversation ? "courseStart.conversationTopic" : "courses.goal")}
        </span>
        <textarea
          dir="auto"
          rows={2}
          maxLength={500}
          required
          disabled={disabled}
          value={direction.goal}
          onChange={(event) =>
            onChange({ ...direction, goal: event.target.value })
          }
          placeholder={t(
            conversation
              ? "courseStart.conversationExample"
              : "courseStart.goalExample",
          )}
        />
      </label>
      {conversation && (
        <label className="course-goal-field">
          <span>{t("courseStart.conversationLevel")}</span>
          <select
            disabled={disabled}
            value={direction.startingLevel ?? ""}
            onChange={(event) => {
              const startingLevel = courseStartingLevels.find(
                (level) => level === event.target.value,
              );
              onChange({ ...direction, startingLevel });
            }}
          >
            <option value="">{t("courseStart.conversationAuto")}</option>
            {courseStartingLevels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}
