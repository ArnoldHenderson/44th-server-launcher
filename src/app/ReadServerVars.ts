import { getRequest } from "./RESTClient";

export function readEUServerVars() {
  return getRequest(
    process.env.EU_API_URL!,
    process.env.EU_HOLDFAST_SERVER_UUID!,
    "/startup",
    process.env.EU_TOKEN!,
  );
}

export function readNAServerVars() {
  return getRequest(
    process.env.NA_API_URL!,
    process.env.NA_HOLDFAST_SERVER_UUID!,
    "/startup",
    process.env.NA_TOKEN!,
  );
}
