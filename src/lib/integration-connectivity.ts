// The connectivity values of integrations, from the file core generates from
// its own translations and icons:
// homeassistant/generated/integration_connectivity.json.
//
// Nothing here may fail the build. When the file can't be read, the page
// says so and links to the file in core.

import { coreGeneratedSource, loadCoreGenerated } from "./core-generated";

const CONNECTIVITY_FILE = "integration_connectivity.json";
export const CONNECTIVITY_SOURCE = coreGeneratedSource(CONNECTIVITY_FILE);

export interface IntegrationConnectivity {
  slug: string;
  name: string;
  description: string;
  icon: string;
}

let connectivity: Promise<IntegrationConnectivity[] | undefined> | undefined;

// Every page that shows the values shares one read per build.
export function getIntegrationConnectivity(): Promise<IntegrationConnectivity[] | undefined> {
  connectivity ??= loadCoreGenerated<IntegrationConnectivity[]>(
    CONNECTIVITY_FILE,
    (data) => Array.isArray(data) && data.every((value) => value.slug && value.name && value.description),
  ).catch((error) => {
    console.warn(`[integration-connectivity] Could not load the connectivity values: ${error}`);
    return undefined;
  });
  return connectivity;
}
