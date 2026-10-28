# Lexophon

**Lexophon** est un projet de *Grapheme-to-Phoneme* (G2P) : à partir d'un mot anglais écrit, le modèle prédit sa prononciation sous forme de séquence de phonèmes CMU accentués.

> Exemple : `though` → `DH OW1`

Le projet compare deux architectures séquence-à-séquence entraînées sur exactement les mêmes données, afin de mesurer précisément l'apport du mécanisme d'attention :

| Modèle | Architecture |
|--------|--------------|
| **Modèle A** (référence) | Seq2Seq : encodeur BiLSTM, décodeur LSTM, contexte = dernier état de l'encodeur uniquement |
| **Modèle B** (principal) | Seq2Seq + attention de Bahdanau : le décodeur consulte tous les états de l'encodeur à chaque pas |

---

## Table des matières

- [Structure du dépôt](#structure-du-dépôt)
- [Données](#données)
- [Pipeline](#pipeline)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Métriques et évaluation](#métriques-et-évaluation)
- [Gestion des homographes](#gestion-des-homographes)
- [Limites](#limites)
- [Licence et crédits](#licence-et-crédits)

---

## Structure du dépôt

```
Lexophon/
├── Data/
│   ├── Raw/
│   │   ├── cmudict-0.7b            # dictionnaire CMU d'origine
│   │   ├── cmudict-0.7b.phones     # catégories de phonèmes
│   │   └── cmudict-0.7b.symbols    # liste des symboles
│   └── Clean/
│       ├── Dictionary.csv          # paires (English, Phonetic) nettoyées
│       └── Homographs.json         # mots ayant plusieurs prononciations valides
├── Notebooks/
│   ├── Pre-Processing.ipynb        # nettoyage et analyse des données
│   ├── Modeling.ipynb              # entraînement des modèles A et B
│   └── Evaluation.ipynb            # évaluation finale et analyse d'erreurs
├── requirements.txt
└── README.md
```

Les dossiers et fichiers suivants sont **générés** lors de l'exécution des notebooks (ils ne sont pas versionnés dans le dépôt) :

- `Data/Clean/mappings.json`, `train.csv`, `val.csv`, `test.csv` (créés par `Modeling.ipynb`)
- `Models/` : poids des encodeurs et décodeurs (créés par `Modeling.ipynb`)

---

## Données

Les données proviennent du **CMU Pronouncing Dictionary (cmudict-0.7b)**.

- `Dictionary.csv` contient deux colonnes : `English` (le mot) et `Phonetic` (phonèmes séparés par des espaces, avec marques d'accent 0/1/2).
- Environ 134 000 lignes après nettoyage.
- Les variantes de prononciation de CMUdict (suffixe `(2)`, `(3)`, etc.) sont conservées comme lignes distinctes pour le même mot.
- `Homographs.json` associe chaque mot à la liste de ses prononciations distinctes, par exemple :

```json
{
  "A": ["AH0", "EY1"],
  "ABBE": ["AE0 B EY1", "AE1 B IY0"]
}
```

---

## Pipeline

### 1. Pré-traitement (`Pre-Processing.ipynb`)

- Lecture du fichier `cmudict-0.7b` (encodage `latin-1`).
- Suppression des commentaires (lignes commençant par `;;;`).
- Suppression du suffixe de variante `(n)` et exclusion des entrées ne commençant pas par une lettre.
- Export vers `Dictionary.csv`.
- Extraction des homographes vers `Homographs.json`.
- Graphiques descriptifs : nombre de lignes, valeurs manquantes, longueur moyenne des mots et des séquences de phonèmes, répartition par lettre initiale.

### 2. Modélisation (`Modeling.ipynb`)

- **Vocabulaires** : caractères (en minuscules) pour l'entrée, phonèmes accentués pour la sortie. Jetons spéciaux : `<pad>=0`, `<sos>=1`, `<eos>=2`.
- **Découpage** train / validation / test (80 % / 10 % / 10 %) effectué **par mot unique** et non par ligne, avec stratification approximative sur la longueur des mots. Ainsi, les différentes prononciations d'un même mot ne fuient jamais d'un ensemble à l'autre.
- **Hyperparamètres principaux** : embeddings de dimension 256, 256 unités par direction pour l'encodeur BiLSTM, taille de lot 64, jusqu'à 40 époques, optimiseur Adam (`1e-3`).
- **Entraînement** : *teacher forcing* à 0,5, écrêtage du gradient (norme globale 1,0), décroissance du taux d'apprentissage sur plateau, arrêt anticipé sur le PER de validation (patience 5), conservation du meilleur point de contrôle.
- **Décodage** : glouton (*greedy*) pendant l'entraînement, **beam search** (largeur 4, normalisation par la longueur) pour l'évaluation finale.
- **Analyse** : courbes d'apprentissage, tableau d'ablation, analyse des pires erreurs, carte de chaleur de l'attention (par exemple sur le mot `though`).

### 3. Évaluation (`Evaluation.ipynb`)

- Recharge les poids depuis `Models/` (aucun réentraînement).
- Compare trois configurations : sans attention, attention + glouton, attention + beam search (largeur 4).
- Score les homographes de manière tolérante (voir plus bas).
- Produit les graphiques de résultats, la distribution des erreurs et la comparaison homographes / mots réguliers.

---

## Installation

Prérequis : Python 3.10 ou supérieur recommandé.

```bash
git clone https://github.com/Hvllvix/Lexophon.git
cd Lexophon

python -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate

pip install -r requirements.txt
```

Dépendances utilisées par les notebooks (à reporter dans `requirements.txt`) :

```
numpy
pandas
matplotlib
tensorflow
jupyter
```

---

## Utilisation

Exécutez les notebooks **dans l'ordre**, depuis le dossier `Notebooks/` (les chemins sont relatifs) :

```bash
cd Notebooks
jupyter notebook
```

1. `Pre-Processing.ipynb` : régénère `Dictionary.csv` et `Homographs.json` à partir des données brutes.
2. `Modeling.ipynb` : construit les vocabulaires, découpe les données, entraîne les modèles A et B et sauvegarde les poids dans `Models/`.
3. `Evaluation.ipynb` : calcule les métriques finales sur le jeu de test.

> Remarque : le graine aléatoire est fixée à `205` partout pour assurer la reproductibilité.

---

## Métriques et évaluation

- **PER** (*Phoneme Error Rate*) : distance de Levenshtein entre la prédiction et la référence, divisée par la longueur de la référence. Plus c'est bas, mieux c'est.
- **WER** (*Word Error Rate*) : proportion de mots dont la prononciation prédite n'est pas exactement correcte. Plus c'est bas, mieux c'est.

Le tableau d'ablation du notebook compare :

| Configuration | Rôle |
|---------------|------|
| Seq2Seq (sans attention) | Valeur « avant » |
| Seq2Seq + attention (glouton) | Apport de l'attention seule |
| Seq2Seq + attention (beam = 4) | Apport du beam search en plus |

Les valeurs chiffrées s'obtiennent en exécutant `Evaluation.ipynb`.

---

## Gestion des homographes

Un mot peut avoir plusieurs prononciations valides (par exemple `ABBE`). Pour ne pas pénaliser à tort un modèle qui prédit une lecture correcte mais différente de la ligne de référence :

- **À l'entraînement** : chaque prononciation reste un exemple distinct, le modèle voit donc toutes les variantes.
- **Au test** : chaque mot n'est évalué qu'une seule fois, contre l'ensemble de ses prononciations valides.
  - Le **WER** considère la prédiction correcte si elle égale *n'importe quelle* prononciation valide.
  - Le **PER** utilise la distance à la prononciation valide *la plus proche*.

---

## Limites

- Le modèle traite chaque mot **isolément** : il ne choisit pas la prononciation selon le contexte de la phrase (par exemple *read* au présent ou au passé).
- Seul l'anglais américain (CMUdict) est couvert, avec des phonèmes au format ARPAbet.
- Les mots rares, les noms propres et les mots étrangers restent les cas les plus difficiles.

---

## Licence et crédits

- Dictionnaire de prononciation : [CMU Pronouncing Dictionary](http://www.speech.cs.cmu.edu/cgi-bin/cmudict), Carnegie Mellon University.
- Mécanisme d'attention : Bahdanau, Cho et Bengio, *Neural Machine Translation by Jointly Learning to Align and Translate* (2014).
- Licence du projet : à préciser (ajoutez un fichier `LICENSE`).
