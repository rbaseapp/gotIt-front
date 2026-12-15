import { expect, test } from "@playwright/test";
import {
  courseWithPlan,
  fixtureCourse,
  fixtureHomework,
} from "../course-fixtures";
import { figmaFixtures } from "./figma-fixtures";

test("a natural conversation program goes from topic and level to preference review", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await figmaFixtures(page, "he");
  const course = {
    ...fixtureCourse,
    ready: true,
    messages: [],
    suggestions: [],
    preferences: {
      ...fixtureCourse.preferences,
      path: "conversation",
      startingLevel: "B2",
      goal: "פוליטיקה ובחירות",
    },
  };
  await page.route("**/api/v1/courses/intake", (route) => {
    expect(route.request().postDataJSON().direction).toEqual({
      path: "conversation",
      startingLevel: "B2",
      goal: "פוליטיקה ובחירות",
    });
    return route.fulfill({ status: 201, json: { course } });
  });
  await page.route(`**/api/v1/courses/${course.id}`, (route) =>
    route.fulfill({ json: { course } }),
  );
  await page.goto("/private-lesson");
  await page.getByRole("link", { name: "תוכנית שיעורים חדשה" }).click();
  await page.getByRole("radio", { name: "שיחה טבעית" }).check();
  await page.getByLabel("על מה נרצה לדבר?").fill("פוליטיקה ובחירות");
  await page.getByLabel("רמת שיחה").selectOption("B2");
  await page.getByRole("button", { name: "בונים תוכנית עם המורה" }).click();
  await expect(
    page.getByRole("button", { name: "ההעדפות מתאימות — נבנה תוכנית" }),
  ).toBeVisible();
});

for (const width of [390, 1440]) {
  test(`private lesson programs preserve the report and exercise context at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await figmaFixtures(page, "he");
    const course = courseWithPlan(true);
    const other = courseWithPlan(true);
    other.id = "10000000-0000-4000-8000-000000000002";
    other.versions[0]!.plan.title = "English for travel";
    const homework = {
      ...fixtureHomework,
      id: fixtureHomework.lessonId,
      courseId: course.id,
    };
    const lesson = {
      id: homework.lessonId,
      course: { courseId: course.id },
      targetLanguageCode: "en",
      supportLanguageCode: "he",
      level: "A1",
      topic: "Talking about yesterday",
      grammarFocus: null,
      teacherVoice: "female",
      speechRate: "normal",
      plannedDurationSeconds: 600,
      actualDurationSeconds: 530,
      targetWords: [],
      status: "completed",
      startedAt: "2026-09-30T10:00:00.000Z",
      endedAt: "2026-09-30T10:08:50.000Z",
      report: {
        summary: "תיארנו אירוע שקרה אתמול.",
        strengths: ["סיפרת את האירוע לפי הסדר."],
        corrections: [
          {
            original: "I go yesterday",
            corrected: "I went yesterday",
            explanation: "כשמדברים על אתמול משתמשים בזמן עבר.",
          },
        ],
        grammarPoints: [],
        vocabulary: [],
        newWordSuggestions: [],
        nextLessonPlan: "בשיעור הבא נשאל שאלות בזמן עבר.",
        recommendedReviewItemIds: [],
      },
    };
    const previous = {
      ...lesson,
      id: "20000000-0000-4000-8000-000000000099",
      status: "summarizing",
      topic: "Earlier lesson",
      startedAt: "2026-09-29T10:00:00.000Z",
      report: null,
    };
    await page.route("**/api/v1/courses", (route) =>
      route.fulfill({
        json: { courses: [course, other], homework: [], available: true },
      }),
    );
    await page.route(`**/api/v1/courses/${course.id}`, (route) =>
      route.fulfill({ json: { course } }),
    );
    await page.route(`**/api/v1/courses/homework/${homework.id}`, (route) =>
      route.fulfill({ json: { homework } }),
    );
    await page.route("**/api/v1/private-lessons?*", (route) => {
      const params = new URL(route.request().url()).searchParams;
      if (!params.has("courseId")) return route.fallback();
      expect(params.get("courseId")).toBe(course.id);
      const older = params.get("cursor") === lesson.id;
      return route.fulfill({
        json: {
          lessons: older ? [previous] : [lesson],
          nextCursor: older ? null : lesson.id,
        },
      });
    });

    await page.goto("/private-lesson");
    await expect(
      page.getByRole("heading", { name: "שיעורים פרטיים" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "תוכנית שיעורים חדשה" }),
    ).toHaveAttribute("href", "/private-lesson?new=1");
    const cards = page.locator(".lesson-programs-grid");
    await expect(cards.getByRole("link")).toHaveCount(2);
    await cards
      .getByRole("link")
      .filter({ hasText: course.versions[0]!.plan.title })
      .click();
    await page.getByRole("button", { name: /Talking about yesterday/ }).click();
    await expect(page.getByText(lesson.report.summary)).toBeVisible();
    await expect(
      page.getByText(lesson.report.corrections[0]!.explanation),
    ).toBeVisible();
    await expect(page.getByText(lesson.report.nextLessonPlan)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width + 1);

    await page.getByRole("link", { name: /מתחילים לתרגל/ }).click();
    await expect(
      page.getByRole("button", { name: "is", exact: true }),
    ).toBeVisible();
    await page.locator(".homework-page .course-text-link").first().click();
    await expect(page.getByText(lesson.report.summary)).toBeVisible();
    await page.getByRole("link", { name: "לשיעורים קודמים" }).click();
    await expect(
      page.getByRole("button", { name: /Earlier lesson/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Talking about yesterday/ }),
    ).toHaveCount(0);
  });
}
