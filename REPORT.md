# Lexophon — Full Project Report

## Executive summary

Lexophon is an English grapheme-to-phoneme system trained on CMU Pronouncing Dictionary 0.7b. It contains one Bahdanau-attention seq2seq model, a probabilistic character n-gram logistic classifier for words with multiple valid pronunciations, reproducible by-word partitions, a documented three-notebook pipeline, a single-screen interactive dashboard, and a project presentation.

The project does not compare two trained architectures. It uses one attention-based G2P model and treats homograph likelihood as a separate probability task.

## Data

CMUdict supplies 134,298 pronunciation rows and 125,696 unique words. The cleaned dictionary remains `Data/Clean/Dictionary.csv`. The homograph map remains `Data/Clean/Homographs.json`.

## Partition

The Modeling notebook creates train, validation, and test partitions in memory by unique word:

- Train: 80 percent approximately.
- Validation: 10 percent approximately.
- Test: 10 percent approximately.

The split uses a seed of 205 and word-length quantile bins. Multiple pronunciations for the same spelling stay in one partition. The split is saved to `Train.csv`, `Validation.csv`, and `Test.csv`.

## Sequence model

The model has:

- Character embedding size 128.
- Bidirectional LSTM encoder with 128 units per direction.
- Bahdanau additive attention over the full encoder sequence.
- LSTM decoder with 256 units.
- Masked sparse categorical cross-entropy.
- Adam optimization and gradient clipping.
- Teacher forcing during training.
- Greedy decoding for test predictions.

The encoder and decoder weights are saved in `Models/LexophonEncoder.weights.h5` and `Models/LexophonDecoder.weights.h5`.

## Homograph classifier

The project trains a logistic classifier on character 2–5 gram TF-IDF features. The binary target indicates whether a word has more than one valid CMUdict pronunciation.

The classifier is saved as `Models/LexophonHomograph.joblib`, and its held-out accuracy and AUC are saved to `Models/LexophonHomograph.json`. The complete corpus probability map is exported to `Models/LexophonProbabilities.json`.

This classifier answers “how likely is this word to have multiple readings?” It does not infer the correct sense in a sentence.

## Evaluation

PER is Levenshtein phoneme edit distance normalized by reference length. WER is the fraction of words with an incorrect full sequence. For homographs, a prediction is accepted against any valid pronunciation.

Test metrics and demonstration predictions are exported to `Models/LexophonMetrics.json` and `Models/LexophonPredictions.json`.

Measured five-epoch results:

- Epoch 1 validation PER: 0.4852; validation WER: 0.9726.
- Epoch 5 validation PER: 0.1623; validation WER: 0.5657.
- Test PER: 0.1629.
- Test WER: 0.5700.
- Test pronunciation rows: 13,467.
- Homograph classifier accuracy: 87.19 percent.
- Homograph classifier AUC: 0.8232.

## Website

`website/index.html` presents a one-screen Vercel-inspired dashboard. It has:

- A fixed-height dark interface with no page scroll.
- A Dictionary mode backed by CMUdict.
- A Model mode backed by exported test predictions.
- A corpus-wide homograph probability ring.
- Animated letter tokens and live input feedback.

## Presentation

`Scripts/Presentation.py` generates `LexophonPresentation.pptx` in the repository root using the trained metrics and split metadata when available.

## Reproducibility

```bash
cd Notebooks
python -m jupyter notebook
python -m jupyter nbconvert --to notebook --execute Modeling.ipynb --output Modeling.ipynb
python -m jupyter nbconvert --to notebook --execute Evaluation.ipynb --output Evaluation.ipynb
cd ..
python Scripts/Presentation.py
python -m http.server 8000
```

Open `http://localhost:8000/website/`.

## Limitations

- The model receives isolated words, not sentence context.
- It models American-English CMUdict pronunciation.
- Rare names and loanwords remain difficult.
- Contextual homograph sense resolution is outside the current scope.
- Model predictions for unseen spellings outside the exported test set are not presented as real neural outputs.
