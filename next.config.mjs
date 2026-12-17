const pages = process.env.GITHUB_PAGES === "true";
const project = process.env.GITHUB_REPOSITORY;

export default {
  devIndicators: false,
  ...(pages ? {
    output: "export",
    basePath: `/${project.split("/")[1]}`,
    images: { unoptimized: true },
  } : {}),
  ...(pages && project === "12isk/axiome" ? {
    env: {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iqpcucakairbmzaiodkf.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_GsuInazci50wFu7kHtlMxw_cqoInPwJ",
    },
  } : {}),
};
