/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Hides the "N" developer badge, which covered the navigation. Errors still show.
  devIndicators: false,
};

export default nextConfig;
