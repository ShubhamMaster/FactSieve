# FactSieve - project brief (stands in for a synopsis)

No synopsis was supplied. The only input was the project title **"Fake News Detection System"** (2026-11-22).
The name, the research question and the design below were chosen in the working session and can be changed.

## Name
**FactSieve** - a sieve keeps what it can hold and lets the rest pass: the system gives a verdict only when its
calibrated confidence is high enough and otherwise says "not sure - check a fact-checker".
(Name check 2026-11-22: no published fake-news paper or system with this name; one unrelated GitHub repository.)

## Paper title
*FactSieve: Leakage-Aware Fake News Detection with Cross-Corpus Evaluation, Calibrated Confidence and Abstention*

## Why this angle
Most student and many published papers train and test on one corpus (ISOT, the Kaggle sets, WELFake) and report
98-99.9 % accuracy. The literature already shows that this number mostly measures source artifacts (for example the
"(Reuters)" dateline that marks nearly all real news in ISOT), duplicates, and overlap between corpora, and that such
models fail on another corpus. A paper that reports another 99 % would be neither new nor credible to a reviewer.

So the paper asks the question a user of a detection *system* actually has:
**if the detector meets news from somewhere else, how good is it, does it know when it is unsure, and what does that cost?**

## Research questions
- **RQ1 (leakage)** How much of the in-corpus score disappears when source artifacts are scrubbed and duplicates /
  cross-corpus copies are removed?
- **RQ2 (transfer)** How do a TF-IDF linear model, DistilBERT and RoBERTa transfer between five public corpora and to a
  sixth, test-only corpus? Does scrubbing help transfer?
- **RQ3 (pooling)** Does training on several corpora (leave-one-corpus-out) close the gap?
- **RQ4 (trust)** Is the confidence calibrated in-corpus and out-of-corpus (ECE, temperature scaling), and does
  abstention (selective prediction) give a usable accuracy at reduced coverage?
- **RQ5 (cost)** Size and single-document CPU latency of each model.

## What is honest to claim (see 02_literature/notes/literature_survey.md, "Gap check")
The Reuters artifact and the cross-corpus collapse are already documented (Zhou 2021, Blackledge 2021, Hoy 2022,
Suprem 2022, Dell'Oglio 2026, Verma 2026). The contribution is the combination in one controlled protocol: scrubbing
x transfer x calibration x abstention x cost, on deduplicated corpora, with a deployable abstaining system.

## System
`factsieve_app.py`: paste a headline or article -> scrubbed text -> pooled model -> calibrated probability ->
verdict **Likely fake / Likely real / Not sure**, with the words that pushed the linear model each way.

## Needs from the authors
- Run the Colab notebook (about 4-5 h of T4 time, resumable) and return `results_colab.zip`.
- Author names, e-mail addresses, guide, target venue (IJERT or other).
