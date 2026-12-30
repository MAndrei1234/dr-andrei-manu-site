# dr-andrei-manu-site
Official website – Dr. Andrei Manu

### Întreținerea bibliotecii și a noutăților

- Pagina `endometrioza.html` este un catalog cu opt categorii, fiecare având o ancoră stabilă `biblioteca-...` și un grup `data-catalog-group`. La fiecare articol aprobat, adăugați un card în categoria potrivită, cu un link valid și `data-search` (termeni relevanți). Ghidul introductiv și ancorele istorice rămân accesibile.
- Articolele de endometrioză folosesc antetul `article-hero` (breadcrumb, rezumat scurt, cuprins interactiv, metadate), corpul integral, ilustrații educaționale autorizate, trimiteri reciproce către ghidurile relevante și întoarcere la categorie.
- În `blog.html` adăugați fiecare noutate aprobată la începutul listei `updates-timeline` sub forma unui link `update-entry`. Prima pagină își actualizează automat cele trei noutăți din această listă; păstrați și cardurile statice de rezervă. Biblioteca afișează automat cel mai recent articol disponibil și catalogat.
- Mențineți meniul și subsolul comune pe paginile noi (`site-nav`, `site-footer`), linkurile relative către fișierele HTML și adresele canonice publice curate (fără extensia .html).
- Sitemap-ul listează toate paginile publice, o singură dată, cu URL-ul canonic curat; la publicarea unui articol, actualizați URL-ul și data relevantă de modificare. Nu creați pagini sau linkuri către articole neaprobate.
