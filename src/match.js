/**
 * Rank offers by the share of startup needs they cover. All amounts are nonfinancial quantities.
 * Sector and stage are contributor preferences: an offer outside them ranks below every offer
 * within them and says why, and its score still reports the needs it covers.
 */
export function matchOffers(startup, offers) {
  if (!Array.isArray(startup.needs) || startup.needs.length === 0) {
    throw new TypeError('A startup must have at least one need');
  }
  const normalize = value => String(value).trim().toLowerCase();
  const accepts = (preferred, value) => !preferred?.length || preferred.map(normalize).includes(normalize(value));
  const needs = [...new Set(startup.needs.map(normalize))];
  return offers.map(offer => {
    const available = new Set((offer.contributions ?? []).map(normalize));
    const coveredNeeds = needs.filter(need => available.has(need));
    const outside = [
      !accepts(offer.sectors, startup.sector) && 'sector',
      !accepts(offer.stages, startup.stage) && 'stage',
    ].filter(Boolean);
    const coverage = `Covers ${coveredNeeds.length} of ${needs.length} needs`;
    return {
      offerId: offer.id,
      contributor: offer.name,
      coveredNeeds,
      score: Math.round(100 * coveredNeeds.length / needs.length),
      withinPreferences: outside.length === 0,
      reason: outside.length ? `${coverage}; ${outside.join(' and ')} outside contributor preferences` : coverage,
    };
  }).filter(match => match.coveredNeeds.length > 0)
    .sort((a, b) => b.withinPreferences - a.withinPreferences || b.score - a.score || String(a.offerId).localeCompare(String(b.offerId)));
}
