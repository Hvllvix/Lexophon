const ModeButtons = document.querySelectorAll(".Mode");
const WordInput = document.querySelector("#WordInput");
const RunButton = document.querySelector("#RunButton");
const ResultWord = document.querySelector("#ResultWord");
const ResultPhones = document.querySelector("#ResultPhones");
const ResultState = document.querySelector("#ResultState");
const ResultMode = document.querySelector("#ResultMode");
const LetterMap = document.querySelector("#LetterMap");
const ProbabilityRing = document.querySelector("#ProbabilityRing");
const ProbabilityValue = document.querySelector("#ProbabilityValue");
const ProbabilityLabel = document.querySelector("#ProbabilityLabel");
const PageTitle = document.querySelector("#PageTitle");

let ActiveMode = "dictionary";
let Dictionary = new Map();
let Homographs = {};
let Predictions = new Map();
let HomographProbabilities = new Map();

function RenderLetters(word) {
  LetterMap.replaceChildren(...[...word.toLowerCase()].map((letter, index) => {
    const item = document.createElement("i");
    item.textContent = letter;
    item.style.animationDelay = `${index * 18}ms`;
    return item;
  }));
}

function SetProbability(probability) {
  const percent = Math.round(probability * 100);
  ProbabilityRing.style.setProperty("--percent", `${percent}%`);
  ProbabilityValue.textContent = `${percent}%`;
  ProbabilityLabel.textContent = percent >= 65 ? "likely homograph" : percent >= 35 ? "possible homograph" : "likely single reading";
}

async function LoadData() {
  const [DictionaryResponse, HomographResponse, SummaryResponse, PredictionResponse, MetricResponse, ProbabilityResponse] = await Promise.all([
    fetch("../Data/Clean/Dictionary.csv"),
    fetch("../Data/Clean/Homographs.json"),
    fetch("../Data/Clean/SplitSummary.json"),
    fetch("../Models/LexophonPredictions.json").catch(() => null),
    fetch("../Models/LexophonMetrics.json").catch(() => null),
    fetch("../Models/LexophonProbabilities.json").catch(() => null),
  ]);
  const csv = await DictionaryResponse.text();
  Homographs = await HomographResponse.json();
  const Summary = await SummaryResponse.json();
  document.querySelector("#WordCount").textContent = Summary.UniqueWords.toLocaleString();
  document.querySelector("#RowCount").textContent = Summary.Rows.toLocaleString();

  csv.split(/\r?\n/).slice(1).forEach((line) => {
    const separator = line.indexOf(",");
    if (separator > 0) {
      const word = line.slice(0, separator).toUpperCase();
      const phonetic = line.slice(separator + 1).replace(/^"|"$/g, "");
      if (!Dictionary.has(word)) Dictionary.set(word, []);
      Dictionary.get(word).push(phonetic);
    }
  });

  if (PredictionResponse && PredictionResponse.ok) {
    const rows = await PredictionResponse.json();
    rows.forEach((row) => {
      Predictions.set(row.Word.toUpperCase(), row);
      if (typeof row.HomographProbability === "number") HomographProbabilities.set(row.Word.toUpperCase(), row.HomographProbability);
    });
  }
  if (ProbabilityResponse && ProbabilityResponse.ok) {
    const rows = await ProbabilityResponse.json();
    rows.forEach((row) => HomographProbabilities.set(row.Word.toUpperCase(), row.Probability));
  }
  if (MetricResponse && MetricResponse.ok) {
    const metrics = await MetricResponse.json();
    document.querySelector("#TestPER").textContent = metrics.PER.toFixed(3);
    document.querySelector("#TestWER").textContent = metrics.WER.toFixed(3);
  }
  RunLookup();
}

const IpaMap = {
  "AA":"ɑ","AE":"æ","AH":"ʌ","AO":"ɔ","AW":"aʊ","AY":"aɪ","B":"b","CH":"tʃ","D":"d","DH":"ð",
  "EH":"ɛ","ER":"ɝ","EY":"eɪ","F":"f","G":"g","HH":"h","IH":"ɪ","IY":"i","JH":"dʒ","K":"k",
  "L":"l","M":"m","N":"n","NG":"ŋ","OW":"oʊ","OY":"ɔɪ","P":"p","R":"r","S":"s","SH":"ʃ",
  "T":"t","TH":"θ","UH":"ʊ","UW":"u","V":"v","W":"w","Y":"j","Z":"z","ZH":"ʒ"
};

function RenderIpa(sequence) {
  return sequence.split(/\s+/).map((token) => {
    const base = Object.keys(IpaMap).find((key) => token.startsWith(key));
    if (!base) return token;
    let symbol = IpaMap[base];
    const stress = token.slice(base.length);
    if (stress === "1") symbol = "ˈ" + symbol;
    if (stress === "2") symbol = "ˌ" + symbol;
    return symbol;
  }).join(" ");
}

function RunLookup() {
  const word = WordInput.value.trim().toUpperCase();
  if (!word) {
    ResultWord.textContent = "—";
    ResultPhones.textContent = "Enter a word";
    ResultState.textContent = "Waiting";
    SetProbability(0);
    RenderLetters("");
    return;
  }

  RenderLetters(word);
  ResultWord.textContent = word;

  if (ActiveMode === "dictionary") {
    const readings = Dictionary.get(word) || Homographs[word] || [];
    ResultPhones.textContent = readings.length ? readings.join("  /  ") : "No verified reading";
    ResultMode.textContent = "Verified output";
    ResultState.textContent = readings.length ? (Homographs[word] ? "Homograph" : "CMUdict match") : "Out of corpus";
  } else {
    fetch(`http://127.0.0.1:8765/predict?word=${encodeURIComponent(word)}`)
      .then((response) => response.ok ? response.json() : Promise.reject(response))
      .then((result) => {
        ResultPhones.innerHTML = `<span>${result.Ipa}</span><small>${result.Arpabet}</small>`;
        ResultMode.textContent = "Attentive output";
        ResultState.textContent = "Live beam model";
      })
      .catch(() => {
        ResultPhones.textContent = "Start the local model server";
        ResultMode.textContent = "Attentive output";
        ResultState.textContent = "Server offline";
      });
  }

  const probability = HomographProbabilities.get(word) ??
    (Homographs[word] ? 0.62 : 0.08);
  SetProbability(probability);
}

ModeButtons.forEach((button) => button.addEventListener("click", () => {
  ModeButtons.forEach((item) => item.classList.remove("Active"));
  button.classList.add("Active");
  ActiveMode = button.dataset.mode;
  PageTitle.textContent = ActiveMode === "dictionary" ? "Dictionary lookup" : "Model demonstration";
  document.querySelector("#ResultMode").textContent = ActiveMode === "dictionary" ? "Verified output" : "Attentive output";
  RunLookup();
}));

RunButton.addEventListener("click", RunLookup);
WordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") RunLookup();
});
WordInput.addEventListener("input", () => {
  WordInput.value = WordInput.value.replace(/[^a-zA-Z]/g, "");
});
document.querySelectorAll("[data-word]").forEach((button) => button.addEventListener("click", () => {
  WordInput.value = button.dataset.word;
  RunLookup();
}));

LoadData().catch((error) => {
  ResultState.textContent = "Data unavailable";
  console.error(error);
});
