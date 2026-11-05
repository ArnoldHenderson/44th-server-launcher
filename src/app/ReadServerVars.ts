import { getRequest } from "./RESTClient";

export function readEUServerVars() {
  return getRequest(
    process.env.PSG_API_URL!,
    process.env.EU_HOLDFAST_SERVER_UUID!,
    "/startup",
    process.env.PSG_TOKEN!,
  );
}

export function readNAServerVars() {
  return getRequest(
    process.env.BRUH_API_URL!,
    process.env.NA_HOLDFAST_SERVER_UUID!,
    "/startup",
    process.env.BRUH_TOKEN!,
  );
}
