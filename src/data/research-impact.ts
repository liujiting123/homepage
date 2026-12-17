/** Dated Google Scholar metrics and verified GitHub repository star counts. */
export const researchImpact = {
  repositoriesVerifiedAt: "2026-12-12",
  citations: {
    count: 212,
    asOf: "2026-12-18",
    hIndex: 4,
    i10Index: 4,
    source: "https://scholar.google.com/citations?user=GVENiysAAAAJ&hl=en",
  },
  repositories: [
    { href: "https://github.com/MINT-SJTU/MorphAct", stars: 42 },
    { href: "https://github.com/MINT-SJTU/Evo-Depth", stars: 75 },
    { href: "https://github.com/MINT-SJTU/Evo-1", stars: 384 },
  ],
} as const;

export const totalProjectStars = researchImpact.repositories.reduce(
  (total, repository) => total + repository.stars,
  0,
);

export function getRepositoryStars(href: string): number | undefined {
  return researchImpact.repositories.find(
    (repository) => repository.href === href,
  )?.stars;
}
