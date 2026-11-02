import getPsgRequest from "./RESTClient";

export default function readEUServerVars() {
  return getPsgRequest(
    process.env.PSG_API_URL!,
    process.env.EU_HOLDFAST_SERVER_UUID!,
    "/startup",
    process.env.PSG_TOKEN!,
  );
}
