const ModeButtons = document.querySelectorAll(".Mode");
const WordInput = document.querySelector("#WordInput");
const LookupForm = document.querySelector("#LookupForm");
const RunButton = document.querySelector("#RunButton");
const ResultWord = document.querySelector("#ResultWord");
const PronunciationList = document.querySelector("#PronunciationList");
const ResultState = document.querySelector("#ResultState");
const ResultMode = document.querySelector("#ResultMode");
const OutputPanel = document.querySelector("#OutputPanel");
const ProbabilityValue = document.querySelector("#ProbabilityValue");
const ProbabilityDescription = document.querySelector("#ProbabilityDescription");
const ProbabilityTrack = document.querySelector("#ProbabilityTrack");
const ProbabilityFill = document.querySelector("#ProbabilityFill");
const TryModelButton = document.querySelector("#TryModelButton");

const ApiRoot = "http://127.0.0.1:8765";
const IpaMap = {
  AA: "ɑ", AE: "æ", AH: "ʌ", AO: "ɔ", AW: "aʊ", AY: "aɪ", B: "b", CH: "tʃ",
  D: "d", DH: "ð", EH: "ɛ", ER: "ɝ", EY: "eɪ", F: "f", G: "ɡ", HH: "h",
  IH: "ɪ", IY: "i", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ",
  OW: "oʊ", OY: "ɔɪ", P: "p", R: "ɹ", S: "s", SH: "ʃ", T: "t", TH: "θ",
  UH: "ʊ", UW: "u", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ",
};
const Vowels = new Set(["AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"]);

let ActiveMode = "dictionary";
let Dictionary = new Map();
let Homographs = {};
let LookupId = 0;

function SetState(Text, IsError = false) {
  ResultState.textContent = Text;
  ResultState.classList.toggle("Error", IsError);
}

function SetBusy(IsBusy) {
  OutputPanel.setAttribute("aria-busy", String(IsBusy));
  RunButton.disabled = IsBusy;
}

function SetProbability(Probability, Description) {
  if (typeof Probability !== "number" || !Number.isFinite(Probability)) {
    ProbabilityValue.textContent = "—";
    ProbabilityDescription.textContent = Description;
    ProbabilityTrack.setAttribute("aria-valuenow", "0");
    ProbabilityFill.style.width = "0%";
    return;
  }
  const Percent = Math.round(Math.max(0, Math.min(1, Probability)) * 100);
  ProbabilityValue.textContent = `${Percent}%`;
  ProbabilityDescription.textContent = Description;
  ProbabilityTrack.setAttribute("aria-valuenow", String(Percent));
  ProbabilityFill.style.width = `${Percent}%`;
}

function ConvertToIpa(Sequence) {
  const Tokens = Sequence.trim().split(/\s+/).filter(Boolean).map((Token) => {
    const Match = Token.match(/^([A-Z]+)([012]?)$/);
    if (!Match || !(Match[1] in IpaMap)) throw new Error(`Unsupported ARPAbet phone: ${Token}`);
    const [, Base, Stress] = Match;
    let Symbol = IpaMap[Base];
    if (Base === "AH" && Stress === "0") Symbol = "ə";
    if (Base === "ER" && Stress === "0") Symbol = "ɚ";
    return { Base, Stress, Symbol };
  });

  const StressBefore = new Map();
  let PreviousNucleus = -1;
  Tokens.forEach((Token, Index) => {
    if (!Vowels.has(Token.Base)) return;
    if (Token.Stress === "1" || Token.Stress === "2") {
      const Onset = Math.min(PreviousNucleus + 1, Index);
      StressBefore.set(Onset, Token.Stress === "1" ? "ˈ" : "ˌ");
    }
    PreviousNucleus = Index;
  });

  return `/${Tokens.map((Token, Index) => `${StressBefore.get(Index) || ""}${Token.Symbol}`).join("")}/`;
}

function RenderPronunciations(Entries) {
  PronunciationList.replaceChildren(...Entries.map((Entry) => {
    const Container = document.createElement("div");
    Container.className = "PronunciationEntry";
    const Ipa = document.createElement("span");
    Ipa.className = "Ipa";
    Ipa.textContent = Entry.Ipa;
    const Arpa = document.createElement("span");
    Arpa.className = "Arpa";
    Arpa.textContent = Entry.Arpabet;
    Container.append(Ipa, Arpa);
    return Container;
  }));
}

async function LoadData() {
  const [DictionaryResponse, HomographResponse, SummaryResponse] = await Promise.all([
    fetch("../Data/Clean/Dictionary.csv"),
    fetch("../Data/Clean/Homographs.json"),
    fetch("../Data/Clean/SplitSummary.json"),
  ]);
  if (!DictionaryResponse.ok || !HomographResponse.ok || !SummaryResponse.ok) {
    throw new Error("Could not load the dictionary data files.");
  }
  const [Csv, HomographData, Summary] = await Promise.all([
    DictionaryResponse.text(),
    HomographResponse.json(),
    SummaryResponse.json(),
  ]);
  Homographs = HomographData;
  document.querySelector("#WordCount").textContent = Summary.UniqueWords.toLocaleString();
  Csv.split(/\r?\n/).slice(1).forEach((Line) => {
    const Separator = Line.indexOf(",");
    if (Separator <= 0) return;
    const Word = Line.slice(0, Separator).toUpperCase();
    const Phones = Line.slice(Separator + 1).replace(/^"|"$/g, "");
    if (!Dictionary.has(Word)) Dictionary.set(Word, []);
    if (!Dictionary.get(Word).includes(Phones)) Dictionary.get(Word).push(Phones);
  });
  await RunLookup();
}

async function LoadProbability(Word, CurrentId) {
  try {
    const Response = await fetch(`${ApiRoot}/probability?word=${encodeURIComponent(Word)}`);
    if (!Response.ok) throw new Error("The probability service is unavailable.");
    const Result = await Response.json();
    if (CurrentId !== LookupId) return;
    SetProbability(Result.HomographProbability, "Probability of multiple readings");
  } catch {
    if (CurrentId === LookupId) SetProbability(null, "Start the model server for an estimate");
  }
}

async function RunLookup() {
  const CurrentId = ++LookupId;
  const Word = WordInput.value.trim().toUpperCase();
  TryModelButton.hidden = true;
  ResultWord.textContent = Word || "—";
  SetProbability(null, "Probability for this spelling");
  if (!Word) {
    RenderPronunciations([]);
    SetState("Waiting");
    SetBusy(false);
    return;
  }

  if (ActiveMode === "dictionary") {
    const Readings = Dictionary.get(Word) || Homographs[Word] || [];
    if (Readings.length) {
      try {
        RenderPronunciations(Readings.map((Arpabet) => ({ Arpabet, Ipa: ConvertToIpa(Arpabet) })));
        SetState(Homographs[Word] ? "Multiple readings" : "Dictionary match");
        ResultMode.textContent = "Dictionary pronunciation";
      } catch (Error) {
        RenderPronunciations([]);
        SetState("Invalid dictionary phone", true);
        console.error(Error);
      }
    } else {
      RenderPronunciations([]);
      SetState("Not in dictionary");
      ResultMode.textContent = "No dictionary match";
      TryModelButton.hidden = false;
    }
    SetBusy(false);
    LoadProbability(Word, CurrentId);
    return;
  }

  SetBusy(true);
  SetState("Predicting…");
  ResultMode.textContent = "Trained model prediction";
  try {
    const Response = await fetch(`${ApiRoot}/predict?word=${encodeURIComponent(Word)}`);
    if (!Response.ok) {
      const ErrorResult = await Response.json();
      throw new Error(ErrorResult.Error || "Model prediction failed.");
    }
    const Result = await Response.json();
    if (CurrentId !== LookupId) return;
    RenderPronunciations([{ Ipa: Result.Ipa, Arpabet: Result.Arpabet }]);
    SetState("Prediction ready");
    SetProbability(Result.HomographProbability, "Probability of multiple readings");
  } catch (Error) {
    if (CurrentId !== LookupId) return;
    RenderPronunciations([]);
    SetState("Model server offline", true);
    ResultMode.textContent = "Prediction unavailable";
    ProbabilityDescription.textContent = "Start the model server for an estimate";
    console.error(Error);
  } finally {
    if (CurrentId === LookupId) SetBusy(false);
  }
}

ModeButtons.forEach((Button) => Button.addEventListener("click", () => {
  ActiveMode = Button.dataset.mode;
  ModeButtons.forEach((Item) => {
    const IsActive = Item === Button;
    Item.classList.toggle("Active", IsActive);
    Item.setAttribute("aria-pressed", String(IsActive));
  });
  RunLookup();
}));

LookupForm.addEventListener("submit", (Event) => {
  Event.preventDefault();
  RunLookup();
});

WordInput.addEventListener("input", () => {
  WordInput.value = WordInput.value.replace(/[^a-zA-Z]/g, "");
});

TryModelButton.addEventListener("click", () => {
  const ModelButton = [...ModeButtons].find((Button) => Button.dataset.mode === "model");
  ModelButton.click();
});

LoadData().catch((Error) => {
  SetState("Dictionary data unavailable", true);
  RenderPronunciations([]);
  console.error(Error);
});
