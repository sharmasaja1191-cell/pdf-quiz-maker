# AI Quiz Master — Bihar Board Class 10

A mobile-friendly quiz workspace for Bihar Board Matric teachers and students.

## Live website

https://sharmasaja1191-cell.github.io/pdf-quiz-maker/

## Hosting and backend

- Frontend: GitHub Pages using .github/workflows/pages.yml
- Backend: Supabase project zwcisohmsihqdbwbxime
- Teacher authentication: Supabase Auth
- Quiz, questions, attempts and source-file metadata: Supabase Postgres
- Private source storage: Supabase Storage bucket quiz-pdfs
- Browser uses the Supabase publishable key only. Never place a Supabase secret/service-role key in this repository.

## Class 10 workspace

- Separate Urdu Medium and Non-Urdu Medium catalogues.
- Hindi is available in both medium catalogues; Urdu language subject appears in the Urdu Medium catalogue.
- Core, language and optional subject presets, with chapter-level quiz grouping.
- Hindi/Devanagari, English and bilingual quiz content.
- Auto, mixed, easy, medium and hard difficulty labels.
- PDF/JPG/PNG/WEBP source upload up to 30 MB into private storage.
- ChatGPT hand-off through the device share sheet where supported, or a copied prompt and manual attachment.
- Import ChatGPT's JSON response, review questions and verify answer keys before publishing.
- Up to 100 questions per quiz. Larger imports are split into Quiz 1, Quiz 2, and so on.
- Teacher quiz library, student share links, student attempts and results.
- Chapter Study Hub for every selected subject/chapter: PDF notes, short Q&A, long Q&A, objective questions, and linked chapter quizzes.
- Teacher can save materials as drafts, publish/unpublish them, and share a student-facing chapter link.
- Published chapter PDFs remain in the private Storage bucket; Storage RLS permits student downloads only for PDFs linked to published chapter material rows.
- ChatGPT prompt hand-off plus JSON import for short answers, long answers, and objective question sets.


## Chapter Study Hub

Each selected chapter has five sections: PDF Notes, Short Question–Answer, Long Question–Answer, Objective Questions, and Chapter Quiz. Teachers can add content, save it as a draft, publish or unpublish it, and share a chapter page with students. For Q&A and objective content, use the in-app ChatGPT prompt, attach the matching textbook/source, and import the JSON response. The app does not silently invent textbook questions or answer keys.

Chapter names are entered by the teacher or suggested from that teacher's existing quizzes and saved chapter materials. A verified, complete BSEB chapter catalogue has not yet been seeded; the official BSEB Matric Model Question Paper 2027 subject list is available at https://biharboardonline.com/modelpapermatric.html.

## Question accuracy and scanned files

The ChatGPT hand-off prompt asks for original source questions and options to be preserved and asks the model not to guess answers that are absent from the source. Teachers must verify each correct option before saving or publishing.

The website does not call a paid model API. It uses the ChatGPT app/site through the user-controlled share/attachment workflow and accepts the returned JSON. Scanned PDFs and images are handled by attaching them to ChatGPT; the browser PDF text extractor is available only for searchable PDFs.

## BSEB subject reference

Subject presets are based on the BSEB Matric Model Question Paper 2027 subject list:
https://biharboardonline.com/modelpapermatric.html

The applicable optional/language subjects can depend on a student's school and registration combination; teachers should choose the subjects that apply to their students.
