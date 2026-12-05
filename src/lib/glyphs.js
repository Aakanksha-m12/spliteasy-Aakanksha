/**
 * A tiny keyword read of the description, purely for a friendly icon.
 * Everything falls back to a receipt.
 */
export function glyphFor(description) {
  const text = String(description).toLowerCase();

  if (/(coffee|chai|tea|cafe|latte|espresso)/.test(text)) return 'cup';
  if (/(pizza|burger|dinner|lunch|breakfast|brunch|food|meal|restaurant|snack|biryani|thali|dhaba)/.test(text))
    return 'food';
  if (/(grocer|vegetable|veggies|market|supermarket|provision|dmart|bigbasket)/.test(text))
    return 'cart';
  if (/(electric|electricity|bill|power|water|gas|wifi|internet|rent|maintenance)/.test(text))
    return 'bulb';
  if (/(cab|taxi|uber|ola|fuel|petrol|diesel|train|bus|flight|ticket|travel|toll|parking)/.test(text))
    return 'car';
  if (/(laundry|clothes|shirt|wash|dry clean)/.test(text)) return 'shirt';
  if (/(mess|hostel|tiffin|dabba|canteen|mess fee)/.test(text)) return 'bowl';
  if (/(party|drinks|beer|club|bar|night)/.test(text)) return 'pizza';

  return 'receipt';
}
