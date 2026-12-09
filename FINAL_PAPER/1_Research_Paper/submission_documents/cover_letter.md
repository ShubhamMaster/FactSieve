# Cover letter (draft - fill the bracketed parts; do not send before the Colab results are merged)

Dear Editor,

We submit the manuscript "FactSieve: Leakage-Aware Fake News Detection with Cross-Corpus Evaluation, Calibrated
Confidence and Abstention" for consideration in [journal / conference].

Text-based fake news detectors are usually trained and tested on one corpus, where they score close to 100 %. The
paper asks what a user of such a detector needs to know instead: how it performs on news from another source, whether
its confidence can be trusted, and what it costs to run. Six public English corpora are brought to one schema,
de-duplicated, made disjoint and audited for source artifacts; a TF-IDF logistic regression, a linear SVM, DistilBERT
and RoBERTa are trained under one budget and every model is scored on every corpus, with calibration and abstention
measured in-corpus and on held-out corpora. Two observations about the data are reported as our own: in our download
all but two of the unique ISOT articles are also contained in WELFake, and the WELFake label values are the reverse of
their published description. [One sentence with the main cross-corpus result, to be written from the final numbers.]
The limits are stated in the paper: English text only, labels that are proxies for veracity, three seeds, and a
detector that judges style and cannot check facts.

The manuscript is original, is not under consideration elsewhere, and all authors have approved it. Parts of the text
and of the experiment code were prepared with the assistance of an AI system; this is disclosed in the Acknowledgment.
Seven of the cited sources are web pages, blog posts or a working paper connected with Civora Nexus, which supported
the project; this is also disclosed in the Acknowledgment, and no result depends on them. All corpora are public and
are not redistributed.

[Corresponding author, affiliation, e-mail]
