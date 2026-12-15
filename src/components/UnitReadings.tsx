import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  completeUnitReading,
  type UnitLearningPath,
} from "../lib/unitLearningPath";
import { errorMessage } from "../lib/product";

export function UnitReadings({
  path,
  onChanged,
}: {
  path: UnitLearningPath;
  onChanged?: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(""),
    [error, setError] = useState("");
  const order = [
    "supported:words",
    "supported:meeting",
    "supported:homework",
    "midpoint:words",
    "midpoint:meeting",
    "midpoint:homework",
    "review:words",
    "review:meeting",
    "review:homework",
  ];
  if (!path.readings?.length) return null;
  return (
    <section
      className="unit-roadmap-card"
      aria-label={t("curriculumReading.title")}
    >
      <h2>{t("curriculumReading.title")}</h2>
      {error && <p role="alert">{error}</p>}
      {[...path.readings]
        .sort((a, b) => order.indexOf(a.after) - order.indexOf(b.after))
        .map((reading) => {
          const [station, kind] = reading.after.split(":");
          return (
            <details
              key={reading.id}
              id={`reading-${reading.id}`}
              className="unit-reading-step"
            >
              <summary>
                <strong dir="auto">{reading.title}</strong> ·{" "}
                {t("curriculumReading.minutes", {
                  count: reading.estimatedMinutes,
                })}
                {reading.complete ? " ✓" : ""}
              </summary>
              <p>
                {t("curriculumReading.after", {
                  stage: `${t(`pathUi.${station}`)} · ${t(`pathChoices.${kind}`)}`,
                })}
              </p>
              {!reading.recommended && !reading.complete && (
                <p>{t("curriculumReading.recommended")}</p>
              )}
              <article
                dir="auto"
                style={{
                  whiteSpace: "pre-wrap",
                  lineHeight: 1.9,
                  overflowWrap: "anywhere",
                }}
              >
                {reading.passage}
              </article>
              {!!reading.questions.length && (
                <>
                  <h3>{t("curriculumReading.questions")}</h3>
                  <ol>
                    {reading.questions.map((question, i) => (
                      <li key={i} dir="auto">
                        {question}
                      </li>
                    ))}
                  </ol>
                </>
              )}
              <button
                className="button secondary"
                disabled={Boolean(busy) || reading.complete}
                onClick={async () => {
                  setBusy(reading.id);
                  setError("");
                  try {
                    await completeUnitReading(
                      path.packId,
                      reading.id,
                      reading.contentHash,
                    );
                    await onChanged?.();
                  } catch (issue) {
                    setError(errorMessage(issue));
                  } finally {
                    setBusy("");
                  }
                }}
              >
                {reading.complete
                  ? t("curriculumReading.completed")
                  : busy === reading.id
                    ? t("curriculumReading.saving")
                    : t("curriculumReading.markRead")}
              </button>
            </details>
          );
        })}
    </section>
  );
}
