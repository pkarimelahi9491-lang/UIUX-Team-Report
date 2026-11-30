/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost'],
  },
  async redirects() {
    return [
      // The site root shows the monthly progress report (public/monthly-report.html).
      {
        source: '/',
        destination: '/monthly-report.html',
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
