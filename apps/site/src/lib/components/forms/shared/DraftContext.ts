"use client";

import { createContext, useContext } from "react";

export type DraftFieldValue = string | number | string[];

export interface DraftContextValue {
	initialValues: Record<string, DraftFieldValue>;
	setValue: (name: string, value: DraftFieldValue) => void;
	submitting: boolean;
}

export const DraftContext = createContext<DraftContextValue | null>(null);

export function useDraftContext() {
	return useContext(DraftContext);
}
