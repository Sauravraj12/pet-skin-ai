import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { analyzeValidatedPetPhoto, validatePetPhoto } from "../lib/ai/visionProvider";

async function liveImage(path: string | undefined): Promise<File | undefined> {
  if (!path) return undefined;
  const bytes = await readFile(path);
  const mime = path.toLowerCase().endsWith(".png") ? "image/png"
    : path.toLowerCase().endsWith(".webp") ? "image/webp"
      : "image/jpeg";
  return new File([bytes], path.split(/[\\/]/).pop() || "pet.jpg", { type: mime });
}

test("live dog and cat image screening", { skip: !process.env.AI_API_KEY || !process.env.LIVE_DOG_IMAGE || !process.env.LIVE_CAT_IMAGE }, async () => {
  const dog = await liveImage(process.env.LIVE_DOG_IMAGE);
  const cat = await liveImage(process.env.LIVE_CAT_IMAGE);
  assert.ok(dog);
  assert.ok(cat);

  const dogValidation = await validatePetPhoto(dog);
  assert.equal(dogValidation.petSpecies, "Dog");
  const dogResult = await analyzeValidatedPetPhoto(dog, "Dog");
  assert.ok(["GREEN", "YELLOW", "RED", "UNABLE_TO_DETERMINE"].includes(dogResult.overallRisk));

  const catValidation = await validatePetPhoto(cat);
  assert.equal(catValidation.petSpecies, "Cat");
  const catResult = await analyzeValidatedPetPhoto(cat, "Cat");
  assert.ok(["GREEN", "YELLOW", "RED", "UNABLE_TO_DETERMINE"].includes(catResult.overallRisk));
});
