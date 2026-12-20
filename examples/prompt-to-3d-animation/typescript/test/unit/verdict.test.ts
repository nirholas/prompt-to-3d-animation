import assert from "node:assert/strict";
import { test } from "node:test";
import { JUDGE_PROMPT, PLAN_PROMPT, betterVerdict, passes } from "../../src/animation.ts";
import { checkVerdict } from "../../src/schemas.ts";
import { verdict as mockVerdict } from "../mock-grok.ts";

// The mock's verdicts, read through the same schema check as the API's.
const verdict = (...args: Parameters<typeof mockVerdict>) => checkVerdict(mockVerdict(...args));

test("betterVerdict prefers a passing verdict, then the higher score", () => {
  const swapped = verdict(90, [{ kind: "swapped_limbs", part: "left_arm", moments: [1], detail: "Arms swapped." }]);
  const good = verdict(74);
  const low = verdict(52);
  assert.equal(passes(swapped), false);
  assert.equal(betterVerdict(swapped, good), good, "a pass beats a higher score that fails");
  assert.equal(betterVerdict(good, swapped), good);
  assert.equal(betterVerdict(low, verdict(58)).score, 58);
  assert.equal(betterVerdict(verdict(82), verdict(70)).score, 82);
});

// Measured live on 2026-12-19: on a correct front-view wave, the old judge prompt scored 52, 90 and 42 (once
// with "swapped limbs") because it named the person's left and right from the viewer's side. Comparing by
// where each limb is in the picture scored 82, 82 and 88, and still called a real (mirrored) swap 3 times
// out of 3. These pin the wording that fixed it.
test("the judge compares limbs by where they are in the picture, since nothing is mirrored", () => {
  assert.match(JUDGE_PROMPT, /rendered from the video's own camera and neither picture is mirrored/);
  assert.match(JUDGE_PROMPT, /Compare limbs by where they are in the picture/);
  assert.match(JUDGE_PROMPT, /Call limbs swapped only when the mannequin moves the limb on the other side of the picture/);
});

test("the shot plan leaves room for a jump and keeps the camera from following it", () => {
  assert.match(PLAN_PROMPT, /frame it for the highest point/);
  assert.match(PLAN_PROMPT, /never follows the person, even when they jump/);
  // A lite clip on 2026-12-19 drew a camera on a tripod into the room after the plan asked for "a camera
  // locked off on a tripod", so the plan asks for a static shot instead and says not to name either.
  assert.doesNotMatch(PLAN_PROMPT, /camera locked off on a tripod/);
  assert.match(PLAN_PROMPT, /Don't mention a tripod or a camera as things in the scene/);
});
