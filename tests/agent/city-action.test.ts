import { describe, expect, it } from "vitest";

import { ACTION_CODES, detectActions } from "@/lib/agent/actions";

const city = (text: string) => detectActions(text).find((a) => a.code === "city");

describe("the assistant flies the visitor to their business in the city", () => {
  it("recognises the business a visitor says they own", () => {
    expect(city("Tengo un restaurante en Pasto")).toEqual({ code: "city", id: "restaurante" });
    expect(city("I run a small shop")).toEqual({ code: "city", id: "tienda" });
    expect(city("Mi consultorio odontológico necesita más pacientes")).toEqual({ code: "city", id: "clinica" });
    expect(city("Somos un taller de motos")).toEqual({ code: "city", id: "taller" });
    expect(city("tengo una oficina contable")).toEqual({ code: "city", id: "oficina" });
  });

  it("stays put when a business is only mentioned, not owned", () => {
    expect(city("¿Cuánto cuesta una página para un restaurante?")).toBeUndefined();
  });

  it("is one of the action codes the chat route accepts", () => {
    expect(ACTION_CODES).toContain("city");
  });
});
