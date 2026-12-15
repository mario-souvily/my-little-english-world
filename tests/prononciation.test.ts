// Tests de prononciation.ts : npx tsx tests/prononciation.test.ts (affiche OK ou les cas en échec).
import { evaluer } from "../src/metier/prononciation";
const cas: [string, string[], boolean][] = [
  ["Hello!", ["hello"], true],
  ["Hello!", ["yellow"], false],
  ["Goodbye!", ["good bye"], true],
  ["Goodbye!", ["goodbye"], true],
  ["sun", ["a sun"], true],
  ["sun", ["son"], true],
  ["sun", ["moon"], false],
  ["two", ["2"], true],
  ["two", ["too"], true],
  ["four", ["for"], true],
  ["Thank you!", ["thank you"], true],
  ["Thank you!", ["think you"], true],
  ["Thank you!", ["bank"], false],
  ["What's your name?", ["what is your name"], true],
  ["What's your name?", ["whats your name"], true],
  ["What's your name?", ["hello"], false],
  ["T-shirt", ["t shirt"], true],
  ["butterfly", ["butter fly"], true],
  ["elephant", ["elefant"], true],
  ["elephant", ["cat"], false],
  ["apple", ["happle", "apple"], true],
  ["Good night!", ["good knight"], true],
];
const echecs = cas.filter(([a, p, ok]) => evaluer(a, p).ok !== ok);
if (echecs.length) {
  console.log("ÉCHECS :", echecs.map(([a, p, ok]) => `${a} / ${p} attendu ${ok}`));
  process.exit(1);
}
console.log("OK", cas.length, "cas");
