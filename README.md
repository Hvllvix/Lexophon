# Lexophon

Lexophon is an English grapheme-to-phoneme (G2P) project. Given a written word, its trained sequence model predicts a pronunciation in stressed CMU ARPAbet. A separate classifier estimates whether the spelling has multiple dictionary pronunciations.

The project includes a reproducible notebook workflow, saved model artifacts, a local inference API, and a responsive website for dictionary lookups and live model demonstrations.

> Dictionary example: `though` → `DH OW1` → `/ˈðoʊ/`

## Features

- One Bahdanau-attention G2P model; no competing model architectures.
- A character n-gram logistic-regression classifier for multiple-pronunciation probability.
- Word-level, seed-205 train, validation, and test partitions.
- Dictionary and live model modes in a single-page website.
- IPA as the primary display, with ARPAbet as a secondary reference.
- Live predictions for alphabetic inputs even when they are not in the dictionary.

## Project layout

```text
Lexophon/
├── Data/
│   ├── Raw/                    # CMUdict source files
│   └── Clean/                  # Dictionary, split files, mappings, summary
├── Models/                     # Saved neural weights, classifier, metrics
├── Notebooks/
│   ├── Pre-Processing.ipynb
│   ├── Modeling.ipynb
│   └── Evaluation.ipynb
├── Scripts/
│   └── ModelServer.py          # Local neural inference and probability API
├── website/
│   ├── assets/                 # Self-hosted Noto Sans font and license
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── LICENSE
└── REPORT.md
```

## Data

The source is CMU Pronouncing Dictionary 0.7b. The cleaned dictionary contains **134,298 pronunciation rows** across **125,696 unique spellings**. Alternate pronunciations are retained and listed in `Data/Clean/Homographs.json`.

The Modeling notebook splits by unique spelling, with five word-length quantile bins and random seed `205`. Thus, alternate pronunciations of a spelling cannot leak between partitions.

| Partition | Unique spellings | Pronunciation rows |
|---|---:|---:|
| Train | 100,560 | 107,420 |
| Validation | 12,568 | 13,411 |
| Test | 12,568 | 13,467 |

The generated files are saved under `Data/Clean/`:

- `Dictionary.csv` and `Homographs.json`: cleaned pronunciations and alternate readings.
- `Train.csv`, `Validation.csv`, and `Test.csv`: row-level data partitions.
- `Mappings.json`: character and phoneme vocabularies and sequence limits.
- `SplitSummary.json`: seed, partition sizes, and overlap counts.

## Notebook workflow

Run the notebooks in order. Their data paths are relative to the `Notebooks/` directory.

1. **`Pre-Processing.ipynb`** — parses the raw dictionary, prepares the cleaned data and homograph map, and explores the dataset.
2. **`Modeling.ipynb`** — builds vocabularies and partitions, trains the G2P model and homograph classifier, and saves metrics and model artifacts.
3. **`Evaluation.ipynb`** — restores the saved models and exports greedy-decoded predictions for held-out test words.

Start Jupyter from the notebook directory:

```bash
cd Notebooks
python -m jupyter notebook
```

## Models and evaluation

### G2P sequence model

The project trains one encoder-decoder model:

| Component | Configuration |
|---|---|
| Input | Lowercase character sequence |
| Encoder | Bidirectional LSTM, 128 units per direction |
| Attention | Bahdanau additive attention, 256 units |
| Decoder | LSTM cell, 256 units |
| Embeddings | 128 dimensions |
| Training | Adam (learning rate 0.001), batch size 128, teacher forcing 0.5 |
| Regularization | Padding masks and global gradient clipping at 1.0 |
| Checkpointing | Up to 8 epochs; retain best validation PER |

The saved weights are `Models/LexophonEncoder.weights.h5` and `Models/LexophonDecoder.weights.h5`. The recorded best validation checkpoint is from epoch 7.

The notebook evaluates with greedy decoding. The live API uses beam search with width 4 and length normalization, so its outputs can differ from the notebook’s reported test metrics.

### Homograph probability

The classifier uses character TF-IDF n-grams of sizes 2–5 and class-balanced logistic regression. It predicts whether a spelling has more than one valid CMUdict pronunciation; it does not use sentence context or select the intended sense.

The vectorizer and classifier are saved in `Models/LexophonHomograph.joblib`. On a separate stratified 90/10 split of unique spellings, the saved metrics are:

- Accuracy: **87.19%**
- ROC AUC: **0.8232**

### Test results

The saved G2P test results in `Models/LexophonMetrics.json` are based on greedy decoding over 13,467 test pronunciation rows:

| Metric | Result |
|---|---:|
| Phoneme Error Rate (PER) | 0.1449 |
| Word Error Rate (WER) | 0.5164 |

Lower is better for both metrics. PER is phoneme edit distance normalized by reference length; for homographs, the closest valid reading is used. WER is exact pronunciation-sequence accuracy, accepting any valid homograph pronunciation. These are aggregate results, not a guarantee that an individual model prediction is correct.

## Website and local API

The website has two modes:

- **Dictionary** — displays verified CMUdict pronunciations and all available readings.
- **Model** — requests a live prediction from the trained model, including for spellings absent from the dictionary.

Both modes present IPA prominently and ARPAbet beneath it. The ARPAbet-to-IPA conversion handles stress placement and common unstressed forms (`AH0` → `ə`, `ER0` → `ɚ`). The interface uses locally hosted Noto Sans font files for its text and IPA.

Model mode requires `Scripts/ModelServer.py`, which loads the saved neural weights and classifier and listens at `http://127.0.0.1:8765`:

- `GET /predict?word=WORD` returns the input word, ARPAbet prediction, IPA rendering, and multiple-reading probability.
- `GET /probability?word=WORD` returns the multiple-reading probability without running G2P inference.

The server accepts ASCII alphabetic words supported by the model’s character map. The model generates predictions for unseen spellings; those predictions are not dictionary-verified.

### Run the showcase

From the repository root, start the model server in one terminal:

```bash
python Scripts/ModelServer.py
```

Start the website’s static server in a second terminal:

```bash
python -m http.server 8000
```

Open [http://localhost:8000/website/](http://localhost:8000/website/). Keep both terminals running while using the showcase. The static server serves the website and data; the model server handles live inference. Running the site directly from a `file://` URL will not provide the required data/API access.

## Requirements and setup note

The notebooks and API use Python packages including NumPy, pandas, Matplotlib, TensorFlow, Jupyter, scikit-learn, and joblib. Use a Python version supported by the TensorFlow package for your platform.

At the time of writing, `requirements.txt` contains unresolved merge-conflict markers, so `pip install -r requirements.txt` is not a reliable setup command. Resolve that file before using it to create a fresh environment.

## Limitations

- The model predicts isolated words and does not disambiguate pronunciation from sentence context.
- The pronunciation inventory is based on American English in CMUdict.
- Test WER of 0.5164 shows that exact sequence errors remain common; rare names, loanwords, and unfamiliar spellings may be especially challenging.
- The homograph classifier estimates the likelihood of multiple readings but does not choose among them.
- Live inference is provided by a local Python server, not a hosted service.

## License and attribution

The project code is licensed under the MIT License in `LICENSE`. Pronunciation data is sourced from [CMU Pronouncing Dictionary](https://www.speech.cs.cmu.edu/cgi-bin/cmudict). The self-hosted Noto Sans font assets and their license are in `website/assets/`.
