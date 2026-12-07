# Lexophon — Project Report

## Project summary

Lexophon is an English grapheme-to-phoneme (G2P) project based on CMU Pronouncing Dictionary 0.7b. The current system uses one Bahdanau-attention sequence model to predict CMU ARPAbet pronunciations, plus a separate logistic-regression classifier that estimates whether a spelling has multiple dictionary readings.

The project includes a three-notebook data, modeling, and evaluation workflow; saved model artifacts; a local inference API; and a responsive web showcase. The showcase can query CMUdict or request a live model prediction. It presents IPA as the primary pronunciation and ARPAbet as a secondary reference.

There is no comparison between two G2P architectures in the current project.

## Data and partitioning

The cleaned dictionary contains **134,298 pronunciation rows** for **125,696 unique spellings**. Alternate pronunciations are retained in `Data/Clean/Dictionary.csv`; `Data/Clean/Homographs.json` maps words with multiple distinct readings to their alternatives.

`Notebooks/Modeling.ipynb` creates deterministic partitions by unique spelling, using seed **205** and five word-length quantile bins. All pronunciations of a spelling remain in the same partition.

| Partition | Unique words | Pronunciation rows |
|---|---:|---:|
| Train | 100,560 | 107,420 |
| Validation | 12,568 | 13,411 |
| Test | 12,568 | 13,467 |

The recorded overlap between partitions is zero. The notebook saves `Train.csv`, `Validation.csv`, `Test.csv`, `Mappings.json`, and `SplitSummary.json` under `Data/Clean/`. Encoded train, validation, and test arrays are also built in memory for modeling.

## Notebook workflow

- **`Notebooks/Pre-Processing.ipynb`** parses and cleans the raw dictionary, creates the cleaned pronunciation data and homograph map, and includes exploratory summaries and plots.
- **`Notebooks/Modeling.ipynb`** builds character and phoneme vocabularies, partitions the data, trains the G2P model, fits the homograph classifier, and records training and test metrics.
- **`Notebooks/Evaluation.ipynb`** reloads the saved weights and classifier, runs greedy inference over the held-out test words, and exports prediction data for inspection.

## G2P model

The single sequence-to-sequence model uses:

- Character embeddings of size 128.
- A bidirectional LSTM encoder with 128 units in each direction and access to the full character-state sequence.
- Bahdanau additive attention with 256 units.
- An LSTM-cell decoder with 256 units.
- Padding masks, teacher forcing at 0.5, and global gradient clipping at 1.0.
- Adam with an initial learning rate of 0.001 and batches of 128.

The notebook trains for up to eight epochs, tracks validation PER, reduces the learning rate after non-improving epochs, and retains the best validation-PER checkpoint. In the recorded history, epoch 7 is the best checkpoint: validation PER **0.1446**, validation WER **0.5100**. The saved encoder and decoder weights are `Models/LexophonEncoder.weights.h5` and `Models/LexophonDecoder.weights.h5`.

The notebook’s reported test metrics use greedy decoding. The live server in `Scripts/ModelServer.py` uses beam search with width 4 and length normalization, so live predictions need not exactly match the notebook’s greedy predictions.

## Homograph probability model

The separate binary classifier predicts whether a spelling has more than one valid CMUdict pronunciation. It uses character TF-IDF n-grams of sizes 2–5 and a class-balanced logistic regression model. Its classifier evaluation uses a stratified 90/10 split of unique spellings with seed 205.

The fitted vectorizer and classifier are saved together in `Models/LexophonHomograph.joblib`. Recorded held-out metrics in `Models/LexophonHomograph.json` are:

- Accuracy: **87.19%**
- ROC AUC: **0.8232**

This probability is a spelling-level estimate, not a sentence-context model and not a prediction of which homograph sense is intended.

## Evaluation results

The saved test results in `Models/LexophonMetrics.json` are:

- Test pronunciation rows: **13,467**
- Phoneme Error Rate (PER): **0.1449**
- Word Error Rate (WER): **0.5164**

PER is phoneme edit distance normalized by reference phoneme count; for a homograph, the minimum edit distance over its valid readings is used. WER measures exact pronunciation-sequence accuracy, accepting any valid dictionary reading for a homograph. These figures describe the notebook’s greedy-decoding evaluation, not guaranteed accuracy for an individual live prediction.

`Models/LexophonHistory.json`, `Models/LexophonPredictions.json`, and `Models/LexophonProbabilities.json` contain training history and generated evaluation/probability exports. The current website does not load the large prediction or corpus-probability exports; its Model mode and probability estimate use the local API instead.

## Website and inference API

The `website/` showcase is a light, responsive, single-page interface with Dictionary and Model modes. Dictionary mode displays verified CMUdict pronunciations and alternate readings. Model mode submits the entered spelling to the trained model, including words that are not in the dictionary. A separate probability display shows the classifier’s estimate for multiple readings.

ARPAbet output is converted to IPA in both the frontend and server. IPA is shown prominently, with ARPAbet beneath it; stress is placed before the inferred syllable onset, and unstressed `AH0` and `ER0` render as `ə` and `ɚ`. The page uses locally hosted Noto Sans font assets and their included license.

`Scripts/ModelServer.py` loads the saved neural weights and homograph classifier and listens on `127.0.0.1:8765`:

- `GET /predict?word=...` returns the word, ARPAbet prediction, IPA rendering, and homograph probability.
- `GET /probability?word=...` returns the homograph probability without running G2P inference.

The server accepts ASCII alphabetic spellings supported by the model’s character map. The website itself is static and must be served from the repository root so its data-file requests resolve correctly.

## Running locally

Run the notebooks in order from the `Notebooks/` working directory so their relative data paths resolve:

1. `Pre-Processing.ipynb`
2. `Modeling.ipynb`
3. `Evaluation.ipynb`

For the showcase, start both services from the repository root in separate terminals:

```bash
python Scripts/ModelServer.py
```

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/website/`. The HTTP server is expected to keep running in its terminal while the site is in use; the model server is a separate process.

## Scope and limitations

- The model predicts isolated American-English words and does not use sentence context.
- Test WER of 0.5164 indicates many exact-sequence errors remain; an individual live prediction can be wrong even when its IPA rendering is formatted correctly.
- Rare names, unfamiliar spellings, and loanwords may be less reliable than common dictionary words.
- The homograph classifier estimates multiple-reading likelihood; it does not select a contextual pronunciation.
- Inference is provided by a local Python server, not a hosted API.
- A presentation generator and presentation file are not present in the current `Scripts/` directory or repository root.
- `README.md` and `requirements.txt` currently contain unresolved merge-conflict markers. They were not changed as part of this report update; resolve them before treating the README or dependency manifest as authoritative for a fresh setup.
