import json
A = r"E:\Reaserch_Paper_work\FactSieve_Fake_News_Detection\FINAL_PAPER\6_Project_Poster\assets"
shots = {"imgs": [A + r"\screenshot_1_verdict_likely_fake.png", A + r"\screenshot_3_batch.png"], "w_cm": 5.3}
c = {
 "title": "FACTSIEVE: A LEAKAGE-AWARE FAKE NEWS DETECTION SYSTEM",
 "title_pt": 21,
 "subtitle": "Cross-corpus evaluation, calibrated confidence and abstention (\u201cnot sure\u201d)",
 "team": "Hrushikesh Shamakant Hire  PRN: 230105131092\nAnurag Vikas Bhadane  PRN: 230105131011\nNikhil Machhindra Bhawar  PRN: 220105131406\nTanvi Anil Kharde  PRN: 220105131488",
 "guide": "[Guide name and designation to be added], Department of Computer Science and Engineering, Sandip University, Nashik",
 "domain": "NLP and Machine Learning (text classification)",
 "min_row_twips": 400,
 "coguide": "Not applicable",
 "font_pt": 11,
 "s01": [
  "Fake news detectors score close to 100 % on the corpus they were trained on, but that score owes much to source artifacts, duplicated documents and corpus overlap. FactSieve measures detectors the way a user meets them: on six cleaned, de-duplicated public corpora, with ten artifact-scrubbing rules, four models and 192 runs. The deployed system answers \u201clikely fake\u201d, \u201clikely real\u201d or \u201cnot sure\u201d."
 ],
 "s02": [
  "- Detectors are trained and tested on one corpus, so accuracy says little about news from another source or year.",
  "- Source marks (e.g. a wire dateline) and duplicates let a classifier learn the source, not the content.",
  "- Confidence is rarely checked, and a wrong \u201cfake\u201d verdict accuses an honest source."
 ],
 "s03": [
  "**Aim:** an honestly tested detector that says \u201cnot sure\u201d when unsure.",
  "- Six public corpora, one schema, leakage controlled.",
  "- Four classifiers compared: in-corpus, cross-corpus, held-out.",
  "- Calibrated scores; accuracy measured under abstention.",
  "- Model size and CPU time per text; a working app."
 ],
 "s04": [
  "**Existing:** train and test on one corpus (ISOT, WELFake), report accuracy in the high nineties, always give a verdict.",
  "**Known:** detectors learn the publisher, not the truth, and lose accuracy on sources they have not seen [1].",
  "**Gap:** no study found joins scrubbing, transfer, calibration, abstention and cost in one protocol and a deployable system."
 ],
 "s05": [
  "- **Data:** six public corpora (ISOT, WELFake, FakeNewsNet, LIAR, COVID-19, FakeNewsAMT; Celebrity test-only), de-duplicated.",
  "- **Scrubbing:** ten readable rules remove source artifacts (datelines, links, handles).",
  "- **Models:** TF-IDF + logistic regression, linear SVM, DistilBERT, RoBERTa; 3 seeds.",
  "- **Tests:** in-corpus, cross-corpus, leave-one-corpus-out, pooled; raw vs scrubbed text.",
  "- **Trust and cost:** temperature scaling [2], calibration error, abstention [3]; model size, CPU latency."
 ],
 "s06": [
  {"img": A + r"\fig_architecture.png", "w_cm": 12.5}
 ],
 "s07": [
  "- **Language and ML:** Python, scikit-learn (TF-IDF, logistic regression, SVM), PyTorch, Hugging Face Transformers (DistilBERT, RoBERTa), NumPy, pandas, Matplotlib.",
  "- **Compute:** laptop (CPU) for data and linear models; free Google Colab T4 GPU for the encoders.",
  "- **Application:** FastAPI + Uvicorn back end, HTML/CSS/JavaScript front end, Docker, pytest.",
  "- **Data and docs:** six public corpora, no database; LaTeX for the documents.",
  "- **Served model:** pooled logistic regression (4 MB); DistilBERT and RoBERTa are an optional, heavier back end.",
  "- **Reproducible:** resumable stage runner with Google Drive mirror; every reported number is produced by script from saved outputs."
 ],
 "s08": [
  "- **Logistic regression:** AUROC 90.1 % in-corpus, 57.9 % across corpora, 63.6 % held-out; 4 MB, 0.4 ms per text.",
  "- **RoBERTa:** 91.7 % / 66.2 % / 71.6 %, but 502 MB and 221.3 ms per text (CPU thread).",
  "- **Calibration, abstention:** ECE 2.2 % in-corpus, 28.7 % cross-corpus; abstaining on the least confident half lifts unseen-corpus accuracy from 63.7 % to 72.5 %.",
  shots,
  "**Limitations:** a style-based screening aid, not a fact-checker."
 ],
 "s09": [
  "Stage I plan, 19 weeks (3 Aug \u2013 10 Dec 2026):",
  "- **Aug \u2013 early Sep:** topic, synopsis, literature survey",
  "- **Sep:** requirements, corpus study, system design",
  "- **Oct:** data preparation and leakage controls; models and tooling",
  "- **Nov:** Colab training runs; analysis and paper",
  "- **Late Nov \u2013 Dec:** reports, log book, final package"
 ],
 "s10": [
  "[1] X. Zhou, H. Elfardy, C. Christodoulopoulos, T. Butler, and M. Bansal, \u201cHidden biases in unreliable news detection datasets,\u201d in Proc. EACL, 2021, pp. 2482\u20132492.",
  "[2] C. Guo, G. Pleiss, Y. Sun, and K. Q. Weinberger, \u201cOn calibration of modern neural networks,\u201d in Proc. ICML, 2017.",
  "[3] Y. Geifman and R. El-Yaniv, \u201cSelective classification for deep neural networks,\u201d in Proc. NeurIPS, 2017."
 ]
}
json.dump(c, open("content.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(shots, open("screenshots_item.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
