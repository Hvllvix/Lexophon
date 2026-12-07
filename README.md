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
