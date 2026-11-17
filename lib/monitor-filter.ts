/**
 * Keyword test used when AI extraction is unavailable. The title must name
 * an admissions, exam or scholarship topic, and the page must not be one of
 * the common non-announcement page types found on official sites.
 */
export function looksLikeAnnouncement(c: { title: string; content: string }) {
  const title = c.title.toLowerCase();
  const text = `${title} ${c.content.toLowerCase()}`;
  const topic = /admission|applicant|application|apply|scholar|entrance|freshm|incoming (first|1st)|college (test|exam)|\b(cat|cet|upcat|acet|dcat|ustet|pupcet|plmat|sase|mucet)\b|financial (aid|assistance)|grant|stipend|enrol/;
  const announcement = /open|now accepting|call for|deadline|schedule|release|result|announce|guideline|requirement|how to apply|qualif|eligib|until|extended/;
  const notAnnouncement = /procurement|bid(ding)?\b|invitation to bid|award notice|vacanc|job|hiring|career|faculty|author at|profile|tribute|obituar|research|conference|ranking|accredit|seminar|webinar|orientation|alumni|\| university of [a-z ]+$/;
  return topic.test(title) && announcement.test(text) && !notAnnouncement.test(title);
}
