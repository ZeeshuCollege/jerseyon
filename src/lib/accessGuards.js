export function isVerifiedAdminProfile(profile) {
  return Boolean(profile && profile.role === 'admin');
}

export function canAccessAdminRoute({ session, profile }) {
  return Boolean(session?.user && isVerifiedAdminProfile(profile));
}

export function filterPublicCatalogRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((row) => row && row.active === true);
}
