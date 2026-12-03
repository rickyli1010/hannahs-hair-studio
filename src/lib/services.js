// Checks services.json when the site builds, so a mistake stops the build with a
// message naming the service instead of leaving a gap in the price list.

export function checkServices(groups) {
  if (!Array.isArray(groups) || groups.length === 0) throw new Error('services.json has no groups.');
  const slugs = new Set();
  for (const group of groups) {
    const where = `services.json group "${group.name ?? group.slug}"`;
    if (!/^[a-z]+(-[a-z]+)*$/.test(group.slug ?? '')) throw new Error(`${where}: slug should be lowercase words joined by hyphens.`);
    if (slugs.has(group.slug)) throw new Error(`${where}: slug "${group.slug}" is used twice.`);
    slugs.add(group.slug);
    if (!group.name) throw new Error(`${where} has no name.`);
    if (!Array.isArray(group.items) || group.items.length === 0) throw new Error(`${where} has no items.`);
    group.items.forEach((item, index) => {
      const at = `${where}, item ${index + 1}`;
      if (!item.name) throw new Error(`${at} has no name.`);
      if (!Number.isInteger(item.from) || item.from <= 0) throw new Error(`${at} ("${item.name}") needs a whole-dollar "from" price.`);
      if (!Number.isInteger(item.minutes) || item.minutes <= 0) throw new Error(`${at} ("${item.name}") needs minutes.`);
    });
  }
  return groups;
}

// A stable id for one line of the price list, such as "cuts-womens-cut-and-style".
export function itemId(group, item) {
  const words = item.name
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .join('-');
  return `${group.slug}-${words}`;
}

// "45 min", "1 hr", "2 hr 30 min".
export function lengthLabel(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export function checkStylists(stylists, levels) {
  const known = new Set(levels.map((level) => level.id));
  const ids = new Set();
  stylists.forEach((stylist, index) => {
    const where = `stylists.json, stylist ${index + 1}`;
    for (const field of ['id', 'name', 'level', 'focus']) {
      if (!stylist[field]) throw new Error(`${where} has no ${field}.`);
    }
    if (ids.has(stylist.id)) throw new Error(`${where}: id "${stylist.id}" is used twice.`);
    ids.add(stylist.id);
    if (!known.has(stylist.level)) {
      throw new Error(`${where} ("${stylist.name}"): level "${stylist.level}" is not in business.json levels.`);
    }
  });
  return stylists;
}
