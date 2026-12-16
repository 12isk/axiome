const basePath = process.env.GITHUB_PAGES === 'true' ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}` : '';
export default { devIndicators: false, ...(process.env.GITHUB_PAGES === 'true' ? { output: 'export', basePath, images: { unoptimized: true } } : {}) };
