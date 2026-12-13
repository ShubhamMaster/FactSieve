# Cover letter (draft - fill the bracketed parts)

Dear Editor,

We submit the manuscript "FactSieve: Leakage-Aware Fake News Detection with Cross-Corpus Evaluation, Calibrated
Confidence and Abstention" for consideration in [journal / conference].

Text-based fake news detectors are usually trained and tested on one corpus, where they score close to 100 %. The
paper asks what a user of such a detector needs to know instead: how it performs on news from another source, whether
its confidence can be trusted, and what it costs to run. Six public English corpora are brought to one schema,
de-duplicated, made disjoint and audited for source artifacts; a TF-IDF logistic regression, a linear SVM,
DistilBERT and RoBERTa are trained under one budget (192 runs over 3 seeds) and every model is scored on
every corpus, with calibration and abstention measured in-corpus, cross-corpus, on held-out corpora and on an
external corpus. Two observations about the data are reported as our own: in our download all but two of the
unique ISOT articles are also contained in WELFake, and the WELFake label values are the reverse of their published
description. The logistic regression reaches a mean AUROC of 90.1 % in-corpus, 57.9 % on another corpus
and 63.6 % on a held-out corpus after training on the four others; RoBERTa narrows the gap
(91.7 %, 66.2 % and 71.6 %) but does not close it. After temperature scaling the calibration error of
the logistic regression is 2.2 % in-corpus and 28.7 % cross-corpus; the encoders are equally well calibrated
in-corpus but worse across corpora (33.5 % for RoBERTa). On one CPU thread RoBERTa needs 221.3 ms per
document against 1.3 ms for the logistic regression on the same machine.
The limits are stated in the paper: English text only, base-size encoders with one fixed fine-tuning recipe,
labels that are proxies for veracity, three seeds, and a detector that judges style and cannot check facts.

The manuscript is original, is not under consideration elsewhere, and all authors have approved it. Parts of the text
and of the experiment code were prepared with the assistance of an AI system; this is disclosed in the Acknowledgment.
Seven of the cited sources are web pages, blog posts or a working paper connected with Civora Nexus, which supported
the project; this is also disclosed in the Acknowledgment, and no result depends on them. All corpora are public and
are not redistributed.

Pratik Bodke, Hrushikesh Shamakant Hire, Anurag Vikas Bhadane, Nikhil Machhindra Bhawar, Tanvi Anil Kharde
Department of Computer Science and Engineering, Sandip University, Nashik, India
[Corresponding author and e-mail to be added]
