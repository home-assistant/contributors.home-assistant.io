// The integration categories, from the file core generates from its own
// translations and icons: homeassistant/generated/integration_categories.json.
//
// Nothing here may fail the build. When the file can't be read, the page
// says so and links to the file in core.

import { coreGeneratedSource, loadCoreGenerated } from "./core-generated";

const CATEGORIES_FILE = "integration_categories.json";
export const CATEGORIES_SOURCE = coreGeneratedSource(CATEGORIES_FILE);

export interface IntegrationSubcategory {
  slug: string;
  name: string;
  icon: string;
}

export interface IntegrationCategory {
  slug: string;
  name: string;
  description: string;
  icon: string;
  subcategories: IntegrationSubcategory[];
}

let categories: Promise<IntegrationCategory[] | undefined> | undefined;

// Every page that shows the categories shares one read per build.
export function getIntegrationCategories(): Promise<IntegrationCategory[] | undefined> {
  categories ??= loadCoreGenerated<IntegrationCategory[]>(
    CATEGORIES_FILE,
    (data) =>
      Array.isArray(data) && data.every((category) => category.slug && Array.isArray(category.subcategories)),
  ).catch((error) => {
    console.warn(`[integration-categories] Could not load the categories: ${error}`);
    return undefined;
  });
  return categories;
}
