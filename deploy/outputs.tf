output "site_bucket_name" {
  value = aws_s3_bucket.site.bucket
}

output "site_prefix" {
  value = var.site_prefix
}

output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.site.id
}

output "site_url" {
  value = "https://${var.domain_name}"
}

output "api_function_name" {
  value = aws_lambda_function.api.function_name
}
