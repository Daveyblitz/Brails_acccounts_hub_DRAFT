"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export type LoginFormState = { error?: string };

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const email = formData.get("email");
  const password = formData.get("password");
  const redirectTo = formData.get("redirectTo");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: typeof redirectTo === "string" && redirectTo ? redirectTo : "/",
    });
    return {};
  } catch (error) {
    // signIn() redirects on success by throwing Next's internal redirect
    // signal — that must propagate, not be treated as a login failure.
    if (error instanceof AuthError) {
      return { error: "Incorrect email or password." };
    }
    throw error;
  }
}
