# FactSieve — final documents (10 Dec 2026)

Project title: **FactSieve: A Leakage-Aware Fake News Detection System**
Paper title: *FactSieve: Leakage-Aware Fake News Detection with Cross-Corpus Evaluation, Calibrated Confidence and
Abstention*

| Folder | Files | Formats |
|---|---|---|
| `1_Research_Paper/` | `FactSieve_IEEE_paper_v1` (IEEE conference format, 12 pages, 69 references) + `submission_documents/` (cover letter, AI disclosure, data availability) | PDF, Word, LaTeX source zip |
| `2_Project_Report_Stage-I/` | `FactSieve_Stage-I_Report` (95 pages) + `README_details.md` | PDF, Word, LaTeX source zip |
| `3_Project_Report_Stage-II/` | `FactSieve_Stage-II_Report` (149 pages) + `README_details.md` | PDF, Word, LaTeX source zip |
| `4_Project_Log_Book/` | `FactSieve_Project_Log_Book` (5 pages) + `README_details.md` | Word, PDF |

## Status
**No placeholder is left in the paper or the reports** (10 Dec 2026): no red `[key]`, `[pending]` or TODO mark.
Every number is measured and inserted from generated macros and tables. The six corpora were downloaded and
prepared, and the TF-IDF logistic regression and the linear SVM were trained and evaluated with three seeds on this
PC on 8 Dec 2026. DistilBERT and RoBERTa were fine-tuned on Google Colab (Tesla T4 GPU, 96 runs, 8-10 Dec 2026 by
the run logs); the same run repeated the linear models and timed the pooled models on its CPU and GPU. The stage
runner finished 100 of 100 stages with no failed stage, and the results were merged with
`03_experiments/code/merge_colab_results.py`. The paper and both reports report all four models (192 runs). The
demonstration application uses the logistic regression by default; the encoders are an optional, heavier back end.

Still open before submission: a mock review, the final overlap (plagiarism) check, and the items below.

## Fill in by hand
- **Paper:** the guide (Mr. Pratik Bodke, first author) and the four student names are in the author block (13 Dec 2026, no PRNs); e-mails of three students are given (Nikhil's and the guide's are not known); still open: target venue. IJERT uses its
  own Word template: paste the Word version into it.
- **Reports and log book:** HoD, Dean (blank lines; student names, PRNs and guide filled); the Member column of the team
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


## Poster and demo video (added 11 Dec 2026)
- `6_Project_Poster/` - `FactSieve_Project_Poster.docx` (editable), `FactSieve_Project_Poster_A3.pdf` (the Sandip University A3 Stage-I poster template, one page) and `FactSieve_Project_Poster_A2.pdf` (the same page scaled to A2 for printing). Fill in the placeholders (names / PRNs / guide where shown, signatures, date) in the DOCX and re-export; `README.md` there lists where each fact comes from.
- `7_Demo_Video/` - `FactSieve_Demo_Video.mp4` (about 1 minute, narrated, recorded by running the project from its source code), the narration text, `make_demo.py` to re-record, screenshots and a `README.md` with what the video shows and does not show.


## Phase-I presentation in the "GroupID-Project Presentation" format (added 11 Dec 2026)
`5_Project_Presentation/FactSieve_Project_Phase-I_Presentation.pptx` (editable, 15 slides with speaker notes on slides 3-14) and `.pdf`. It follows the university's GroupID template
(title, outline, abstract, problem and objectives, literature review, methodology, architecture, tools, implementation and screenshots, results, challenges,
future enhancements, conclusion, references, Q&A). Fill in on slide 1 and the footer: the group ID (`CSE-____`), the presentation date, and any `________` marks (the four names and PRNs and the group ID CSE-A15 are filled; the guide is Mr. Pratik Bodke). Source and build files: `13_presentation_groupid/`.
