// Lightbox item for a studio project that has a write-up (`details` in studioPage.work).
export const workDetailItem = (w) => ({
  title: w.name,
  type: 'image',
  src: w.image,
  alt: w.imageAlt,
  details: {
    ...w.details,
    category: w.category,
    link: w.url ? { label: 'View live site', url: w.url } : null,
  },
});
