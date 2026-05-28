import { NextResponse } from "next/server";

import {
  createSessionCookie,
  getSessionCookieName,
  getSessionMaxAge,
  verifyPassword,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/lib/models/user";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message ?? "Invalid login payload." },
        { status: 400 }
      );
    }

    const user = await UserModel.findOne({ email: result.data.email });

    if (!user || !verifyPassword(result.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });

    response.cookies.set({
      name: getSessionCookieName(),
      value: await createSessionCookie(user._id.toString()),
      httpOnly: true,
      maxAge: getSessionMaxAge(),
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to log in right now.",
      },
      { status: 500 }
    );
  }
}
