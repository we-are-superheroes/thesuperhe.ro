/**
 * Types for importing image files (`import photo from '@/public/x.jpg'`).
 * Next adds the same line to next-env.d.ts, but that file is generated and
 * not in git, so a type check that runs before any build (CI) would not know
 * what an imported image is.
 */
/// <reference types="next/image-types/global" />
