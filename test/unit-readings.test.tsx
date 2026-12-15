import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { UnitReadings } from "../src/components/UnitReadings";
import {
  completeUnitReading,
  type UnitLearningPath,
} from "../src/lib/unitLearningPath";
vi.mock("../src/lib/unitLearningPath", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/lib/unitLearningPath")>()),
  completeUnitReading: vi.fn(),
}));
const path = {
  packId: "11111111-1111-4111-8111-111111111111",
  words: [],
  stations: [],
  nextAction: { kind: "words", station: null, homeworkId: null },
  readings: [
    {
      id: "intro",
      title: "Hello Maya",
      passage: "Hello, Maya. How are you?",
      after: "supported:meeting",
      estimatedMinutes: 2,
      questions: ["Who is greeted?"],
      contentHash: "a".repeat(64),
      complete: false,
      recommended: false,
    },
  ],
} as UnitLearningPath;
it("shows reading context and questions, and submits only the current server fingerprint", async () => {
  vi.mocked(completeUnitReading).mockResolvedValue({ path });
  const onChanged = vi.fn(async () => {});
  render(<UnitReadings path={path} onChanged={onChanged} />);
  expect(screen.getByText("Who is greeted?")).toBeInTheDocument();
  expect(screen.getByText(/מומלץ להשלים/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "סיימתי לקרוא" }));
  await waitFor(() => expect(onChanged).toHaveBeenCalledOnce());
  expect(completeUnitReading).toHaveBeenCalledWith(
    path.packId,
    "intro",
    "a".repeat(64),
  );
});
it("preserves the article on a failed save and allows a retry", async () => {
  vi.mocked(completeUnitReading)
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValue({ path });
  render(<UnitReadings path={path} />);
  fireEvent.click(screen.getByRole("button", { name: "סיימתי לקרוא" }));
  await screen.findByRole("alert");
  expect(screen.getByText(path.readings![0]!.passage)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "סיימתי לקרוא" })).toBeEnabled();
});
