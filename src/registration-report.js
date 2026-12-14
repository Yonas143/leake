export const options = {
  city: ['Addis Ababa', 'Adama', 'Bahir Dar', 'Dire Dawa', 'Hawassa', 'Jimma', 'Mekelle', 'Other'],
  route: ['Local', 'Diaspora'],
  form: ['Sole proprietor', 'One-member PLC', 'PLC', 'Share company', 'Partnership', 'Other'],
  step: [
    'Name reservation',
    'Document authentication',
    'Commercial registration',
    'Tax ID',
    'Business licence',
    'Pension registration',
  ],
  surprise: [
    'None',
    'Repeat visit',
    'Extra document',
    'Additional cost',
    'Portal outage',
    'Longer than expected',
    'Other',
  ],
};
export function registrationReport(form, now = new Date()) {
  const month = String(form.get('month') ?? '');
  if (
    form.get('website') ||
    form.get('consent') !== 'on' ||
    !/^202[56]-(0[1-9]|1[0-2])$/.test(month) ||
    month > now.toISOString().slice(0, 7)
  )
    return null;
  const days = String(form.get('days') ?? ''),
    fee = String(form.get('fee') ?? '');
  if (!/^\d{1,3}$/.test(days) || Number(days) > 366 || !/^\d{1,8}(\.\d{1,2})?$/.test(fee)) return null;
  const data = { month, days: Number(days), fee: Number(fee), step: form.get('step') };
  for (const [key, values] of Object.entries(options)) {
    const value = form.get(key);
    if (!values.includes(value)) return null;
    data[key] = value;
  }
  return data;
}
