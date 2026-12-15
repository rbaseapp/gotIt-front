import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { CoursePreferences } from "../lib/courses";

type Direction = Pick<CoursePreferences, "path" | "goal">;
const paths = ["goal", "comprehensive", "grammar"] as const;

export function CourseDirectionFields({
  direction,
  onChange,
  disabled,
}: {
  direction: Direction;
  onChange: (direction: Direction) => void;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const pathName = useId();
  return (
    <>
      <fieldset className="course-direction" disabled={disabled}>
        <legend>{t("courses.path")}</legend>
        <div className="course-direction-options">
          {paths.map((path) => (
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
        <span>{t("courses.goal")}</span>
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
          placeholder={t("courseStart.goalExample")}
        />
      </label>
    </>
  );
}
