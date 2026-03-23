"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export interface BrandSoul {
  id: string;
  name: string;
  logos: {
    primary: string | null;
    secondary: string | null;
    mark: string | null;
  };
  colors: { id: string; name: string; value: string }[];
  typography: { id: string; label: string; font: string }[];
  vision: {
    purpose: string;
    problem: string;
    audience: string;
    features: string;
    niceToHave: string;
    vibe: string;
    techStack: string;
    inspiration: string;
    lore: string;
  } | null;
  soulText: string | null; // AI generated
}

interface BrandSoulContextType {
  businesses: BrandSoul[];
  activeBusinessId: string | null;
  setActiveBusinessId: (id: string | null) => void;
  updateBusinessDna: (id: string, updates: Partial<BrandSoul>) => void;
  deleteBusiness: (id: string) => void;
  updateLogos: (id: string, logos: Partial<BrandSoul['logos']>) => void;
  addColor: (id: string) => void;
  updateColor: (id: string, colorId: string, value: string) => void;
  deleteColor: (id: string, colorId: string) => void;
  addTypography: (id: string) => void;
  updateTypography: (id: string, typoId: string, value: string) => void;
  deleteTypography: (id: string, typoId: string) => void;
  addBusiness: (name: string) => string;
  activeBusiness: BrandSoul | null;
}

const BrandSoulContext = createContext<BrandSoulContextType | null>(null);

export const useBrandSoul = () => {
  const ctx = useContext(BrandSoulContext);
  if (!ctx) throw new Error("useBrandSoul must be used within BrandSoulProvider");
  return ctx;
};

export function BrandSoulProvider({ children }: { children: React.ReactNode }) {
  const [businesses, setBusinesses] = useState<BrandSoul[]>([
    {
      id: "cummin-id",
      name: "Cummin",
      logos: { primary: null, secondary: null, mark: null },
      colors: [
        { id: "c1", name: "Primary", value: "#3b82f6" },
        { id: "c2", name: "Secondary", value: "#10b981" },
        { id: "c3", name: "Accent", value: "#f59e0b" },
      ],
      typography: [
        { id: "t1", label: "Primary", font: "Space Grotesk" },
        { id: "t2", label: "Secondary", font: "Inter" },
      ],
      vision: null,
      soulText: null,
    },
  ]);
  const [activeBusinessId, setActiveBusinessId] = useState<string | null>("cummin-id");

  const activeBusiness = businesses.find((b) => b.id === activeBusinessId) || null;

  const updateBusinessDna = useCallback((id: string, updates: Partial<BrandSoul>) => {
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  }, []);

  const deleteBusiness = useCallback((id: string) => {
    setBusinesses((prev) => {
      const filtered = prev.filter((b) => b.id !== id);
      if (activeBusinessId === id) {
        setActiveBusinessId(filtered[0]?.id || null);
      }
      return filtered;
    });
  }, [activeBusinessId]);

  const updateLogos = useCallback((id: string, logos: Partial<BrandSoul['logos']>) => {
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, logos: { ...b.logos, ...logos } } : b))
    );
  }, []);

  const addColor = useCallback((id: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              colors: [...b.colors, { id: `c-${Date.now()}`, name: "New Color", value: "#ffffff" }],
            }
          : b
      )
    );
  }, []);

  const updateColor = useCallback((id: string, colorId: string, value: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              colors: b.colors.map((c) => (c.id === colorId ? { ...c, value } : c)),
            }
          : b
      )
    );
  }, []);

  const deleteColor = useCallback((id: string, colorId: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              colors: b.colors.filter((c) => c.id !== colorId),
            }
          : b
      )
    );
  }, []);

  const addTypography = useCallback((id: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              typography: [
                ...b.typography,
                { id: `t-${Date.now()}`, label: "New Font", font: "Inter" },
              ],
            }
          : b
      )
    );
  }, []);

  const updateTypography = useCallback((id: string, typoId: string, value: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              typography: b.typography.map((t) => (t.id === typoId ? { ...t, font: value } : t)),
            }
          : b
      )
    );
  }, []);

  const deleteTypography = useCallback((id: string, typoId: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              typography: b.typography.filter((t) => t.id !== typoId),
            }
          : b
      )
    );
  }, []);

  const addBusiness = useCallback((name: string) => {
    const id = `biz-${Date.now()}`;
    const newBiz: BrandSoul = {
      id,
      name,
      logos: { primary: null, secondary: null, mark: null },
      colors: [{ id: "c1", name: "Primary", value: "#3b82f6" }],
      typography: [{ id: "t1", label: "Primary", font: "Space Grotesk" }],
      vision: null,
      soulText: null,
    };
    setBusinesses((prev) => [...prev, newBiz]);
    return id;
  }, []);

  return (
    <BrandSoulContext.Provider
      value={{
        businesses,
        activeBusinessId,
        setActiveBusinessId,
        updateBusinessDna,
        deleteBusiness,
        updateLogos,
        addColor,
        updateColor,
        deleteColor,
        addTypography,
        updateTypography,
        deleteTypography,
        addBusiness,
        activeBusiness,
      }}
    >
      {children}
    </BrandSoulContext.Provider>
  );
}
