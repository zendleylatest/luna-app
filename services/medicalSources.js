/**
 * Verified citations for Luna chat replies (App Store guideline 1.4.1).
 *
 * Links come ONLY from this curated list of NHS / MedlinePlus / WHO pages
 * (each checked to resolve). The model never writes URLs, so none can be
 * fabricated. Topics are matched from the user's question + the reply.
 */
const S = {
  nhsPeriods: ["NHS: Periods", "https://www.nhs.uk/conditions/periods/"],
  nhsPain: ["NHS: Period pain", "https://www.nhs.uk/conditions/period-pain/"],
  nhsHeavy: ["NHS: Heavy periods", "https://www.nhs.uk/conditions/heavy-periods/"],
  nhsIrregular: ["NHS: Irregular periods", "https://www.nhs.uk/conditions/irregular-periods/"],
  nhsPms: ["NHS: Premenstrual syndrome (PMS)", "https://www.nhs.uk/conditions/pre-menstrual-syndrome/"],
  nhsMenopause: ["NHS: Menopause", "https://www.nhs.uk/conditions/menopause/"],
  nhsIbuprofen: ["NHS Medicines: Ibuprofen", "https://www.nhs.uk/medicines/ibuprofen-for-adults/"],
  nhsParacetamol: ["NHS Medicines: Paracetamol", "https://www.nhs.uk/medicines/paracetamol-for-adults/"],
  nhsNaproxen: ["NHS Medicines: Naproxen", "https://www.nhs.uk/medicines/naproxen/"],
  nhsContraception: ["NHS: Contraception", "https://www.nhs.uk/contraception/"],
  nhsPregnancy: ["NHS: Pregnancy", "https://www.nhs.uk/pregnancy/"],
  nhsPcos: ["NHS: PCOS", "https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/"],
  nhsEndo: ["NHS: Endometriosis", "https://www.nhs.uk/conditions/endometriosis/"],
  mlpMenstruation: ["MedlinePlus: Menstruation", "https://medlineplus.gov/menstruation.html"],
  mlpPms: ["MedlinePlus: Premenstrual syndrome", "https://medlineplus.gov/premenstrualsyndrome.html"],
  mlpMenopause: ["MedlinePlus: Menopause", "https://medlineplus.gov/menopause.html"],
  mlpIbuprofen: ["MedlinePlus: Ibuprofen", "https://medlineplus.gov/druginfo/meds/a682159.html"],
  mlpAcetaminophen: ["MedlinePlus: Acetaminophen", "https://medlineplus.gov/druginfo/meds/a681004.html"],
  mlpNaproxen: ["MedlinePlus: Naproxen", "https://medlineplus.gov/druginfo/meds/a681029.html"],
  mlpPcos: ["MedlinePlus: PCOS", "https://medlineplus.gov/polycysticovarysyndrome.html"],
  mlpEndo: ["MedlinePlus: Endometriosis", "https://medlineplus.gov/endometriosis.html"],
  whoMenopause: ["WHO: Menopause", "https://www.who.int/news-room/fact-sheets/detail/menopause"],
  whoContraception: ["WHO: Family planning / contraception", "https://www.who.int/news-room/fact-sheets/detail/family-planning-contraception"],
};

// [regex, source keys]. Medicine rows come first so they win the cap.
const TOPICS = [
  [/ibuprofen|advil|motrin|nurofen/i, ["nhsIbuprofen", "mlpIbuprofen", "nhsPain"]],
  [/paracetamol|acetaminophen|tylenol|panadol/i, ["nhsParacetamol", "mlpAcetaminophen", "nhsPain"]],
  [/naproxen|aleve/i, ["nhsNaproxen", "mlpNaproxen", "nhsPain"]],
  [/nsaid|painkiller|pain relief|medication|medicine|supplement|tablet|dose|\bpills?\b/i, ["nhsPain", "nhsIbuprofen", "nhsParacetamol", "mlpMenstruation"]],
  [/birth control|contracepti|\bIUD\b|implant/i, ["nhsContraception", "whoContraception"]],
  [/pcos|polycystic/i, ["nhsPcos", "mlpPcos"]],
  [/endometriosis/i, ["nhsEndo", "mlpEndo"]],
  [/menopaus/i, ["nhsMenopause", "whoMenopause", "mlpMenopause"]],
  [/pregnan|conceiv|fertil|ovulat/i, ["nhsPregnancy", "nhsPeriods", "mlpMenstruation"]],
  [/\bPMS\b|premenstrual|PMDD|mood swing/i, ["nhsPms", "mlpPms"]],
  [/heavy|clots?|flooding/i, ["nhsHeavy", "mlpMenstruation"]],
  [/irregular|missed period|late period|no period|absent|spotting/i, ["nhsIrregular", "mlpMenstruation"]],
  [/cramp|pain|ache|dysmenorrh/i, ["nhsPain", "mlpMenstruation"]],
];
const GENERAL = ["nhsPeriods", "mlpMenstruation"];
const MAX_SOURCES = 4;

function pickSources(text, replyLength) {
  const keys = [];
  for (const [re, list] of TOPICS) {
    if (re.test(text)) for (const k of list) if (!keys.includes(k)) keys.push(k);
  }
  if (!keys.length && replyLength >= 150) keys.push(...GENERAL);
  return keys.slice(0, MAX_SOURCES).map((k) => S[k]);
}

/** Returns the reply with a "Sources" block appended (or unchanged). */
function appendSources(reply, userText = "") {
  const body = String(reply || "").trim();
  if (!body || /\n\*\*Sources/i.test(body)) return body;
  const picked = pickSources(`${userText}\n${body}`, body.length);
  if (!picked.length) return body;
  const lines = picked.map(([name, url]) => `- [${name}](${url})`).join("\n");
  return `${body}\n\n**Sources**\n${lines}\n\n_General information only, not medical advice. Please check with a doctor or pharmacist._`;
}

module.exports = { appendSources };
