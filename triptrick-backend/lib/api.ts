import { NextResponse } from "next/server";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: init?.headers
  });
}

export function created<T>(data: T) {
  return ok(data, { status: 201 });
}

export function fail(status: number, message: string, details?: unknown) {
  return NextResponse.json(
    {
      error: message,
      details
    },
    { status }
  );
}
