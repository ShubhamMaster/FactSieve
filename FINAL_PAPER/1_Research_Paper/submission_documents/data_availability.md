# Data and code availability (text for the submission form / paper footnote)

All corpora are public and were downloaded without registration. The URL, byte size, SHA-256 and MD5 of every file
actually used are written by `prepare_data.py` to `results/provenance.json` during the run (copy the table from there
into the camera-ready version if the venue asks for it).

| Corpus | Source | Terms stated by the source (checked 2026-11-22) | Cite |
|---|---|---|---|
| ISOT Fake News | University of Victoria ISOT lab page (zip with True.csv, Fake.csv) | no licence stated; citation requested | Ahmed, Traore, Saad 2017; 2018 |
| WELFake | Zenodo record 4561253 | CC BY 4.0 | Verma et al. 2021 |
| FakeNewsNet (minimal release: titles, URLs) | github.com/KaiDMML/FakeNewsNet, `dataset/` | no licence file; citation requested | Shu et al. 2020 |
| LIAR | cs.ucsb.edu/~william/data/liar_dataset.zip | README: research purposes only | Wang 2017 |
| COVID-19 Fake News (CONSTRAINT 2021) | github.com/diptamath/covid_fake_news, `data/` (participant copy with test labels) | not licensed by the dataset authors; repository is MIT | Patwa et al. 2021 |
| FakeNewsAMT + Celebrity | web.eecs.umich.edu/~mihalcea/downloads.html | citation requested | Perez-Rosas et al. 2018 |

The two encoders start from the public Hugging Face checkpoints `distilbert-base-uncased` and `roberta-base`;
they were fine-tuned on a Google Colab runtime with one Tesla T4 GPU.

We do not redistribute any corpus. The released package contains the code, the list of sources, the identifiers of the
evaluation documents (hashes, no text), and the model scores from which all tables are computed.

Observation to report (not an erratum by the authors): the WELFake description says "0 = fake, 1 = real"; the loader
checks this against Reuters datelines and records the result in `results/data_summary.json` (`extra`).

TODO (authors): public repository URL for the code and scores.
