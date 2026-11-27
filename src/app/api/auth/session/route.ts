import { apiError } from "@/lib/api";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  void request.url;
  try {
    return Response.json({ user: await getSession() });
  } catch (error) {
    return apiError(error);
  }
}
