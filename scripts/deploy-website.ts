/**
 * Publishes dist/ to S3 the same way as the Gitzi sites (aws-architect).
 *   SITE_BUCKET_NAME=… npx tsx scripts/deploy-website.ts publish [prefix]
 * The prefix must match the CloudFront origin path (tofu output site_prefix).
 */
import awsArchitectModule from 'aws-architect';
import type { AwsArchitect as AwsArchitectClass, WebsiteDeploymentOptions } from 'aws-architect';

// The package is CommonJS (module.exports = class); its typings declare a named export.
const AwsArchitect = awsArchitectModule as unknown as typeof AwsArchitectClass;

const [, , action, prefix = 'v1'] = process.argv;
if (action !== 'publish') {
  console.error('Usage: tsx scripts/deploy-website.ts publish [prefix]');
  process.exit(1);
}
const bucket = process.env.SITE_BUCKET_NAME;
if (!bucket) {
  console.error('SITE_BUCKET_NAME env var is required');
  process.exit(1);
}
const region = process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'eu-central-2';

const awsArchitect = new AwsArchitect(
  { name: 'rhosys-recovery-site', version: '0.0.0' },
  { regions: [region], deploymentBucket: bucket, sourceDirectory: 'dist', description: 'Rhosys Recovery website' },
  { bucket, contentDirectory: 'dist' },
);

// HTML and feeds: short browser cache, long stale-while-revalidate (as on gitzigo.com).
const swr = 'public, max-age=300, stale-while-revalidate=86400, stale-if-error=86400';
const options: WebsiteDeploymentOptions = {
  cacheControlRegexMap: [
    { regex: /^_astro\//, value: 'public, max-age=31536000, immutable' },
    { regex: /^(og|brand)\//, value: 'public, max-age=86400' },
    { regex: /^(favicon|apple-touch-icon)/, value: 'public, max-age=86400' },
    { regex: /^js\//, value: 'public, max-age=3600' },
    { value: swr },
  ],
  // llms.txt, robots.txt, security.txt and the feeds contain umlauts.
  contentTypeMappingOverride: {
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
  },
};

await awsArchitect.publishWebsite(prefix, options);
console.log(`Published s3://${bucket}/${prefix}/`);
