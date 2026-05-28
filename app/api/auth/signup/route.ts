import { NextResponse } from "next/server";

import {
  createSessionCookie,
  getSessionCookieName,
  getSessionMaxAge,
  hashPassword,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/lib/models/user";
import { signupSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message ?? "Invalid signup payload." },
        { status: 400 }
      );
    }

    const existingUser = await UserModel.findOne({ email: result.data.email }).lean();

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await UserModel.create({
      name: result.data.name,
      email: result.data.email,
      passwordHash: hashPassword(result.data.password),
    });

    const response = NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    );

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
          error instanceof Error ? error.message : "Unable to create account right now.",
      },
      { status: 500 }
    );
  }
}
