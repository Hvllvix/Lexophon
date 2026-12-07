"""Local inference server for Lexophon."""

import json
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import joblib
import numpy as np
import pandas as pd
import tensorflow as tf


Root = Path(__file__).resolve().parents[1]
Data = Root / "Data" / "Clean"
Models = Root / "Models"
HomographAssets = joblib.load(Models / "LexophonHomograph.joblib")
HomographVectorizer = HomographAssets["Vectorizer"]
HomographClassifier = HomographAssets["Classifier"]

Mappings = json.loads((Data / "Mappings.json").read_text(encoding = "utf-8"))
CharacterMap = Mappings["CharacterMap"]
PhonemeMap = Mappings["PhonemeMap"]
PhonemeReverse = {index : phoneme for phoneme, index in PhonemeMap.items()}
MaximumCharacter = Mappings["MaximumCharacter"]
MaximumPhoneme = Mappings["MaximumPhoneme"]
EmbeddingSize = 128
DecoderHidden = 256


class EncoderAttention(tf.keras.Model) :
    def __init__(self, Vocabulary, EmbedSize, Hidden) :
        super().__init__()
        self.Embedding = tf.keras.layers.Embedding(Vocabulary, EmbedSize, mask_zero = True)
        self.BiLSTM = tf.keras.layers.Bidirectional(
            tf.keras.layers.LSTM(Hidden, return_sequences = True, return_state = True)
        )
        self.ProjectHidden = tf.keras.layers.Dense(DecoderHidden)
        self.ProjectCell = tf.keras.layers.Dense(DecoderHidden)

    def call(self, Inputs) :
        Embedded = self.Embedding(Inputs)
        Sequence, ForwardHidden, ForwardCell, BackwardHidden, BackwardCell = self.BiLSTM(Embedded)
        Hidden = self.ProjectHidden(tf.concat([ForwardHidden, BackwardHidden], axis = -1))
        Cell = self.ProjectCell(tf.concat([ForwardCell, BackwardCell], axis = -1))
        return Sequence, (Hidden, Cell)


class BahdanauAttention(tf.keras.layers.Layer) :
    def __init__(self, Units) :
        super().__init__()
        self.QueryDense = tf.keras.layers.Dense(Units)
        self.SequenceDense = tf.keras.layers.Dense(Units)
        self.ScoreDense = tf.keras.layers.Dense(1)

    def call(self, Query, Sequence, Mask) :
        Scores = self.ScoreDense(tf.nn.tanh(
            self.QueryDense(tf.expand_dims(Query, 1)) + self.SequenceDense(Sequence)
        ))
        Scores = tf.squeeze(Scores, -1)
        Scores = tf.where(Mask, Scores, tf.fill(tf.shape(Scores), -1e9))
        Weights = tf.nn.softmax(Scores, axis = -1)
        Context = tf.reduce_sum(Sequence * tf.expand_dims(Weights, -1), axis = 1)
        return Context, Weights


class DecoderAttention(tf.keras.Model) :
    def __init__(self, Vocabulary, EmbedSize, Hidden) :
        super().__init__()
        self.Embedding = tf.keras.layers.Embedding(Vocabulary, EmbedSize, mask_zero = True)
        self.Attention = BahdanauAttention(Hidden)
        self.LSTM = tf.keras.layers.LSTMCell(Hidden)
        self.Output = tf.keras.layers.Dense(Vocabulary)

    def Step(self, Previous, State, Sequence, Mask) :
        Embedded = self.Embedding(Previous)
        Context, Weights = self.Attention(State[0], Sequence, Mask)
        Output, NewState = self.LSTM(tf.concat([Embedded, Context], axis = -1), states = State)
        State = (NewState[0], NewState[1])
        return self.Output(Output), State, Weights


Encoder = EncoderAttention(len(CharacterMap), EmbeddingSize, 128)
Decoder = DecoderAttention(len(PhonemeMap), EmbeddingSize, DecoderHidden)
DummyCharacters = np.zeros((1, MaximumCharacter), dtype = np.int32)
DummySequence, DummyState = Encoder(DummyCharacters)
Decoder.Step(tf.zeros([1], dtype = tf.int32), DummyState, DummySequence, tf.ones([1, MaximumCharacter], dtype = tf.bool))
Decoder.built = True
Encoder.load_weights(str(Models / "LexophonEncoder.weights.h5"))
Decoder.load_weights(str(Models / "LexophonDecoder.weights.h5"))
PredictionCache = {}


def EncodeWord(word) :
    Ids = [CharacterMap["<sos>"]] + [CharacterMap[character] for character in word.lower()] + [CharacterMap["<eos>"]]
    return np.array([Ids + [CharacterMap["<pad>"]] * (MaximumCharacter - len(Ids))], dtype = np.int32)


def DecodeWord(word) :
    if word in PredictionCache :
        return PredictionCache[word]
    CharacterBatch = EncodeWord(word)
    Sequence, State = Encoder(CharacterBatch, training = False)
    Mask = tf.not_equal(CharacterBatch, CharacterMap["<pad>"])
    Beams = [(0.0, tf.fill([1], PhonemeMap["<sos>"]), State, [])]
    Finished = []

    for Position in range(MaximumPhoneme) :
        Candidates = []
        for Score, Current, BeamState, Tokens in Beams :
            Logits, NewState, _ = Decoder.Step(Current, BeamState, Sequence, Mask)
            Values, Indices = tf.math.top_k(Logits[0], k = 4)
            LogProbabilities = tf.nn.log_softmax(Logits[0])
            for Rank in range(4) :
                Token = int(Indices[Rank].numpy())
                NextScore = Score + float(LogProbabilities[Token].numpy())
                if Token == PhonemeMap["<eos>"] :
                    Length = len(Tokens)
                    Normalized = NextScore / (((5 + Length) / 6) ** 0.6)
                    Finished.append((Normalized, Tokens))
                elif Token not in (PhonemeMap["<pad>"], PhonemeMap["<sos>"]) :
                    Candidates.append((NextScore, tf.constant([Token]), NewState, Tokens + [PhonemeReverse[Token]]))
        Beams = sorted(Candidates, key = lambda Item : Item[0], reverse = True)[:4]
        if not Beams :
            break

    if Finished :
        Result = max(Finished, key = lambda Item : Item[0])[1]
        PredictionCache[word] = Result
        return Result
    if Beams :
        Result = max(Beams, key = lambda Item : Item[0])[3]
        PredictionCache[word] = Result
        return Result
    PredictionCache[word] = []
    return []


IpaMap = {
    "AA" : "ɑ", "AE" : "æ", "AH" : "ʌ", "AO" : "ɔ", "AW" : "aʊ",
    "AY" : "aɪ", "B" : "b", "CH" : "tʃ", "D" : "d", "DH" : "ð",
    "EH" : "ɛ", "ER" : "ɝ", "EY" : "eɪ", "F" : "f", "G" : "ɡ",
    "HH" : "h", "IH" : "ɪ", "IY" : "i", "JH" : "dʒ", "K" : "k",
    "L" : "l", "M" : "m", "N" : "n", "NG" : "ŋ", "OW" : "oʊ",
    "OY" : "ɔɪ", "P" : "p", "R" : "ɹ", "S" : "s", "SH" : "ʃ",
    "T" : "t", "TH" : "θ", "UH" : "ʊ", "UW" : "u", "V" : "v",
    "W" : "w", "Y" : "j", "Z" : "z", "ZH" : "ʒ",
}
Vowels = {"AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"}


def RenderIpa(tokens) :
    Parsed = []
    for Token in tokens :
        Match = re.fullmatch(r"([A-Z]+)([012]?)", Token)
        if Match is None or Match.group(1) not in IpaMap :
            raise ValueError(f"Unsupported ARPAbet phone: {Token}")
        Base, Stress = Match.groups()
        Symbol = IpaMap[Base]
        if Base == "AH" and Stress == "0" :
            Symbol = "ə"
        elif Base == "ER" and Stress == "0" :
            Symbol = "ɚ"
        Parsed.append((Base, Stress, Symbol))

    StressBefore = {}
    PreviousNucleus = -1
    for Index, (Base, Stress, _) in enumerate(Parsed) :
        if Base not in Vowels :
            continue
        if Stress in ("1", "2") :
            Onset = min(PreviousNucleus + 1, Index)
            StressBefore[Onset] = "ˈ" if Stress == "1" else "ˌ"
        PreviousNucleus = Index
    Transcription = "".join(f"{StressBefore.get(Index, '')}{Symbol}" for Index, (_, _, Symbol) in enumerate(Parsed))
    return f"/{Transcription}/"


def GetHomographProbability(word) :
    Features = HomographVectorizer.transform([word.lower()])
    return float(HomographClassifier.predict_proba(Features)[0, 1])


class RequestHandler(BaseHTTPRequestHandler) :
    def send_json(self, Status, Body) :
        Payload = json.dumps(Body).encode("utf-8")
        self.send_response(Status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(Payload)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(Payload)

    def do_GET(self) :
        Request = urlparse(self.path)
        Query = parse_qs(Request.query)
        if Request.path not in ("/predict", "/probability") :
            self.send_json(404, {"Error" : "Not found"})
            return
        Word = Query.get("word", [""])[0].strip().lower()
        if not Word or not Word.isascii() or not Word.isalpha() :
            self.send_json(400, {"Error" : "Use letters A to Z only"})
            return
        if any(Character not in CharacterMap for Character in Word) :
            self.send_json(400, {"Error" : "Word contains unsupported characters"})
            return
        Probability = GetHomographProbability(Word)
        if Request.path == "/probability" :
            self.send_json(200, {
                "Word" : Word.upper(),
                "HomographProbability" : Probability,
            })
            return
        Tokens = DecodeWord(Word)
        self.send_json(200, {
            "Word" : Word.upper(),
            "Arpabet" : " ".join(Tokens),
            "Ipa" : RenderIpa(Tokens),
            "HomographProbability" : Probability,
        })

    def log_message(self, Format, *Arguments) :
        return


if __name__ == "__main__" :
    Server = ThreadingHTTPServer(("127.0.0.1", 8765), RequestHandler)
    print("Lexophon model server: http://127.0.0.1:8765")
    Server.serve_forever()
