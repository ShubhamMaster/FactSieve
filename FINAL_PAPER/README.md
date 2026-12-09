# FactSieve — final documents (8 Dec 2026)

Project title: **FactSieve: A Leakage-Aware Fake News Detection System**
Paper title: *FactSieve: Leakage-Aware Fake News Detection with Cross-Corpus Evaluation, Calibrated Confidence and
Abstention*

| Folder | Files | Formats |
|---|---|---|
| `1_Research_Paper/` | `FactSieve_IEEE_paper_v1` (IEEE conference format, 10 pages, 69 references) + `submission_documents/` (cover letter, AI disclosure, data availability) | PDF, Word, LaTeX source zip |
| `2_Project_Report_Stage-I/` | `FactSieve_Stage-I_Report` (94 pages) + `README_details.md` | PDF, Word, LaTeX source zip |
| `3_Project_Report_Stage-II/` | `FactSieve_Stage-II_Report` (about 140 pages) + `README_details.md` | PDF, Word, LaTeX source zip |
| `4_Project_Log_Book/` | `FactSieve_Project_Log_Book` (5 pages) + `README_details.md` | Word, PDF |

## Status — not ready to submit yet
**The DistilBERT / RoBERTa results are missing.** They need a GPU and the Colab run has not been done. Everything
else is real: the six corpora were downloaded and prepared, and the logistic regression and linear SVM were trained
and evaluated with three seeds on this PC on 8 Dec 2026. Missing values are printed in red (`[key]` or `[pending]`)
in the paper and the reports; nothing is invented.

To finish:
1. Run the notebook: `03_experiments/colab/HOW_TO_RUN_COLAB.md` (upload `factsieve_code.zip` to
   `My Drive/FactSieve/`, open `FactSieve_Colab.ipynb`, T4 GPU, Run all; about 5 hours, estimated; resumable).
2. Put `results_colab.zip` in `03_experiments/colab/` and tell Claude (or run
   `python 03_experiments/code/merge_colab_results.py` and `bash 09_submission_package/rebuild_all.sh`).
3. The paper's interpretation paragraphs (red TODO notes in Results, Discussion, Conclusion, Abstract) and one
   paragraph each in Chapters 9 and 11 of the Stage-II report are then written from the encoder results, followed by
   the mock review and the final overlap check.

## Fill in by hand
- **Paper:** author names, affiliations, e-mails (placeholders in the author block); target venue. IJERT uses its
  own Word template: paste the Word version into it.
- **Reports and log book:** student names, PRNs, guide, HoD, Dean (blank lines); the Member column of the team
  table; the plagiarism table in Annexure B of the Stage-II report; the yellow draft entries of the log book.

## Civora Nexus / Shubham Dighe
Only in the research paper: seven context references in the middle of the reference list (company pages, three blog
posts, one working paper), one paragraph in Related Work, and thanks plus a disclosure in the Acknowledgment. He is
not in the author block. The reports and the log book do not mention him or the company. Details:
`02_literature/web_sources_report.md`.

## Where things are
Colab package: `03_experiments/colab/` · experiment code: `03_experiments/code/` · results and tables:
`07_figures_tables/` · work log and open points: `PROGRESS.md` · rebuild everything:
`bash 09_submission_package/rebuild_all.sh` (needs MiKTeX, pandoc, Microsoft Word).
The earlier contents of this folder (draft PDF, `source/`, notebook copy) were moved to
`09_submission_package/_previous_final_layout/`.
