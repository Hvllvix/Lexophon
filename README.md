<<<<<<< HEAD
# Lexophon

**Lexophon** is an English grapheme-to-phoneme research project. It converts a written word into stressed CMU ARPAbet phonemes with a Bahdanau-attention seq2seq model and reports multiple-reading probability with a character n-gram logistic classifier.

> Example: `though` → `DH OW1`

## Showcase

The project includes a single-screen, dark dashboard with Dictionary and Model modes:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/website/`.

Model mode requires the local inference server:

```bash
python Scripts/ModelServer.py
```

The server listens at `http://127.0.0.1:8765` and supports arbitrary alphabetic words represented by the trained model.

## Model

| Component | Configuration |
|---|---|
| Encoder | Bidirectional LSTM, 128 units per direction |
| Attention | Bahdanau additive attention |
| Decoder | LSTM, 256 units |
| Embeddings | 128 dimensions |
| Training | Adam, masked cross-entropy, seed 205 |
| Inference | Greedy decoding |

## Repository

```text
Lexophon/
├── Data/
│   ├── Raw/
│   └── Clean/
├── Models/
├── Notebooks/
│   ├── Pre-Processing.ipynb
│   ├── Modeling.ipynb
│   └── Evaluation.ipynb
├── Scripts/
│   └── Presentation.py
├── website/
├── LexophonPresentation.pptx
├── REPORT.md
└── requirements.txt
```

## Data

CMU Pronouncing Dictionary 0.7b supplies 134,298 pronunciation rows and 125,696 unique words. The cleaned source remains in `Data/Clean/Dictionary.csv`.

The Modeling notebook creates in-memory train, validation, and test partitions by unique word, then preserves them as:

- `Data/Clean/Train.csv`
- `Data/Clean/Validation.csv`
- `Data/Clean/Test.csv`
- `Data/Clean/Mappings.json`
- `Data/Clean/SplitSummary.json`

Every partition uses seed 205 and every homograph pronunciation remains in the same partition.

## Notebook workflow

1. Run `Notebooks/Pre-Processing.ipynb` for cleaned data and exploratory plots.
2. Run `Notebooks/Modeling.ipynb` for splitting, G2P training, homograph classification, and model saving.
3. Run `Notebooks/Evaluation.ipynb` for test metrics, prediction export, and error inspection.

```bash
cd Notebooks
python -m jupyter notebook
```

## Homograph probability

A character 2–5 gram TF-IDF logistic classifier predicts whether a word has more than one valid pronunciation. The website uses this probability as a separate uncertainty signal; it does not infer sentence-level sense.

## Metrics

- PER: Levenshtein phoneme edit distance divided by reference length.
- WER: Fraction of words whose full predicted sequence is incorrect.
- Homograph-aware PER and WER accept any valid pronunciation for a homograph.

## Presentation

```bash
python Scripts/Presentation.py
```

The script generates `LexophonPresentation.pptx` in the repository root.

## Installation

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## License

MIT
=======
# Lexophon

**Lexophon** is a *Grapheme-to-Phoneme* (G2P) machine learning project: given a written English word, the model predicts its pronunciation as a sequence of stressed CMU phonemes.

> Example: `though` → `DH OW1`

The project compares two sequence-to-sequence (Seq2Seq) architectures trained on identical data to precisely measure the benefit of the attention mechanism:

| Model | Architecture |
|---|---|
| **Model A** (Baseline) | Seq2Seq: BiLSTM encoder, LSTM decoder, context = final encoder state only |
| **Model B** (Main) | Seq2Seq + Bahdanau attention: decoder attends to all encoder states at each step |

---

## Table of Contents

- [Repository Structure](#repository-structure)
- [Data](#data)
- [Pipeline](#pipeline)
- [Installation](#installation)
- [Usage](#usage)
- [Metrics and Evaluation](#metrics-and-evaluation)
- [Handling Homographs](#handling-homographs)
- [Limitations](#limitations)
- [License and Credits](#license-and-credits)

---

## Repository Structure

```
Lexophon/
├── Data/
│   ├── Raw/
│   │   ├── cmudict-0.7b            # original CMU dictionary
│   │   ├── cmudict-0.7b.phones     # phoneme categories
│   │   └── cmudict-0.7b.symbols    # symbol list
│   └── Clean/
│       ├── Dictionary.csv          # cleaned (English, Phonetic) pairs
│       └── Homographs.json         # words with multiple valid pronunciations
├── Notebooks/
│   ├── Pre-Processing.ipynb        # data cleaning and exploratory analysis
│   ├── Modeling.ipynb              # training Models A and B
│   └── Evaluation.ipynb            # final evaluation and error analysis
├── requirements.txt
└── README.md
```

The following directories and files are **generated** during notebook execution (they are not tracked in the git repository):

- `Data/Clean/mappings.json`, `train.csv`, `val.csv`, `test.csv` (created by `Modeling.ipynb`)
- `Models/`: saved weights for encoders and decoders (created by `Modeling.ipynb`)

---

## Data

The dataset is derived from the **CMU Pronouncing Dictionary (cmudict-0.7b)**.

- `Dictionary.csv` contains two columns: `English` (the word) and `Phonetic` (space-separated phonemes with stress markers 0/1/2).
- Approximately 134,000 rows after cleaning.
- CMUdict pronunciation variants (suffixes like `(2)`, `(3)`, etc.) are preserved as distinct rows for the same word.
- `Homographs.json` maps each word to its list of valid distinct pronunciations, for example:

```json
{
  "A": ["AH0", "EY1"],
  "ABBE": ["AE0 B EY1", "AE1 B IY0"]
}
```

---

## Pipeline

### 1. Pre-Processing (`Pre-Processing.ipynb`)

- Reads `cmudict-0.7b` (`latin-1` encoding).
- Strips comment lines (starting with `;;;`).
- Removes variant suffixes (`(n)`) and excludes entries that do not start with a letter.
- Exports to `Dictionary.csv`.
- Extracts homographs to `Homographs.json`.
- Visual exploration: row counts, missing values, mean word and phoneme sequence lengths, distribution by initial letter.

### 2. Modeling (`Modeling.ipynb`)

- **Vocabularies**: lowercased characters for the input, stressed phonemes for the output. Special tokens: `<pad>=0`, `<sos>=1`, `<eos>=2`.
- **Train / Val / Test Split** (80% / 10% / 10%) performed **by unique word** rather than row-by-row, with approximate stratification on word length. This guarantees that alternate pronunciations of the same word never leak across splits.
- **Key Hyperparameters**: embedding dimension of 256, 256 units per direction for the BiLSTM encoder, batch size of 64, up to 40 epochs, Adam optimizer (`1e-3`).
- **Training**: teacher forcing at 0.5, gradient clipping (global norm 1.0), ReduceLROnPlateau learning rate decay, early stopping on validation PER (patience 5), best checkpoint saving.
- **Decoding**: greedy decoding during validation/training, **beam search** (width 4, length normalization) for final evaluation.
- **Analysis**: training curves, ablation table, worst-case error analysis, attention heatmaps (e.g. for the word `though`).

### 3. Evaluation (`Evaluation.ipynb`)

- Reloads weights from `Models/` (no retraining required).
- Compares three configurations: without attention, attention + greedy, attention + beam search (width 4).
- Evaluates homographs tolerantly (see below).
- Produces performance charts, error distributions, and homograph vs. regular word breakdowns.

---

## Installation

Prerequisites: Python 3.10 or higher recommended.

```bash
git clone https://github.com/Hvllvix/Lexophon.git
cd Lexophon

python -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate

pip install -r requirements.txt
```

Dependencies used by the notebooks (included in `requirements.txt`):

```
numpy
pandas
matplotlib
tensorflow
jupyter
```

---

## Usage

Run the notebooks **in sequential order** from the `Notebooks/` directory (paths are relative):

```bash
cd Notebooks
jupyter notebook
```

1. `Pre-Processing.ipynb`: regenerates `Dictionary.csv` and `Homographs.json` from the raw data.
2. `Modeling.ipynb`: builds vocabularies, splits data, trains Models A and B, and saves checkpoints to `Models/`.
3. `Evaluation.ipynb`: computes final metrics and plots on the test set.

> Note: The random seed is fixed to `205` across all notebooks for full reproducibility.

---

## Metrics and Evaluation

- **PER** (*Phoneme Error Rate*): Levenshtein edit distance between predicted and reference phoneme sequences, normalized by reference length. Lower is better.
- **WER** (*Word Error Rate*): percentage of words whose predicted phoneme sequence does not match the reference exactly. Lower is better.

The ablation table compares:

| Configuration | Role |
|---|---|
| Seq2Seq (without attention) | Baseline ("before") |
| Seq2Seq + attention (greedy) | Impact of attention mechanism alone |
| Seq2Seq + attention (beam = 4) | Added benefit of beam search decoding |

Quantitative results are computed by running `Evaluation.ipynb`.

---

## Handling Homographs

A word may have multiple valid pronunciations (e.g. `ABBE`). To avoid unfairly penalizing a model that predicts a valid pronunciation that simply differs from the primary reference row:

- **During Training**: each pronunciation remains an independent training example so the model learns all valid forms.
- **During Testing**: each word is evaluated once against the set of all its valid pronunciations.
  - **WER** counts the prediction as correct if it matches *any* valid pronunciation.
  - **PER** measures edit distance against the *closest* valid pronunciation.

---

## Limitations

- The model operates at the **word level in isolation**: it cannot disambiguate pronunciations based on sentence context (e.g., distinguishing past vs. present tense of *read*).
- Covers General American English (CMUdict) using ARPAbet phoneme notation.
- Rare words, foreign loanwords, and uncommon proper nouns remain challenging edge cases.

---

## License and Credits

- Pronunciation dictionary: [CMU Pronouncing Dictionary](http://www.speech.cs.cmu.edu/cgi-bin/cmudict), Carnegie Mellon University.
- Attention mechanism: Bahdanau, Cho, and Bengio, *Neural Machine Translation by Jointly Learning to Align and Translate* (2014).
- License: specify in `LICENSE` file.
>>>>>>> 81a7c7b9f987c017890d1f473932247a8c879567
