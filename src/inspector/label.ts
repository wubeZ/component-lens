import type { ComponentInfo } from "./react";

const SEPARATOR = " › ";
export const MINIFIED_NOTICE = "(minified, use a dev build)";

/** Builds the label text, outermost parent first: "App › Layout › NavItem". */
export function formatLabel(info: Pick<ComponentInfo, "name" | "parents">): string {
	const path = [...info.parents].reverse().concat(info.name).join(SEPARATOR);
	return looksMinified(info.name) ? `${path} ${MINIFIED_NOTICE}` : path;
}

/** Production builds rename components to one or two characters. */
function looksMinified(name: string): boolean {
	return name.length <= 2;
}
